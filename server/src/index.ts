import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { allowedOrigins, env } from './env.js'
import { withSession } from './http.js'
import { supabase } from './supabase.js'
import { adminLoanRouter, loanRouter } from './loan/routes.js'
import { loadPersistedApplications } from './loan/applications.js'
import { sweepSessions } from './sessions.js'
import { loadPlatformSettings, requireAdmin, rotateAdminKey, savePlatformSettings, type PlatformSettings } from './admin-settings.js'
import { listWalletRequests, listWalletTransactions, resolveWalletRequest } from './wallet.js'
import { refreshAccountDebts } from './loan/applications.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: (origin, callback) => {
      // Requêtes sans Origin (health check Render, curl, tests) sont acceptées.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(new Error('Origine non autorisée'))
    },
  }),
)
app.use(express.json({ limit: '256kb' }))

app.get('/health', async (_req, res) => {
  let database = 'unknown'

  try {
    // La sonde interroge l'API d'administration de Supabase : elle vérifie à la
    // fois que le projet répond et que la clé de service est valide.
    // Timeout court : la sonde Render doit répondre vite, même si Supabase
    // est injoignable. Sans cela, /health resterait bloqué et Render
    // considérerait le service comme dégradé.
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error('délai dépassé')), 3000)
    })

    try {
      const { error } = await Promise.race([
        supabase.auth.admin.listUsers({ page: 1, perPage: 1 }),
        timeout,
      ])
      database = error ? `error: ${error.message}` : 'ok'
    } finally {
      if (timer) clearTimeout(timer)
    }
  } catch (e) {
    database = `error: ${(e as Error).message}`
  }

  res.status(200).json({
    status: 'ok',
    service: 'cryptoloan-api',
    env: env.NODE_ENV,
    database,
    timestamp: new Date().toISOString(),
  })
})

/**
 * Résolution de la session et rattachement du compte authentifié.
 *
 * Placé avant les routeurs : la session (cookie `cl_session`) est résolue une
 * fois, et le compte du client est rattaché à elle si la requête porte un
 * jeton d'accès Supabase valide. Les routes lisent ensuite la session résolue.
 */
app.use('/api/loan', (req, res, next) => {
  withSession(req, res).then(
    () => next(),
    (error) => next(error),
  )
})

app.use('/api/loan', loanRouter)
app.get('/api/public/settings', async (_req, res) => {
  try {
    const settings = await loadPlatformSettings()
    res.json({ contacts: settings.contacts.filter((contact) => contact.active), depositMethods: settings.depositMethods.filter((method) => method.active), payoutMethods: settings.payoutMethods.filter((method) => method.active), details: settings.details })
  } catch (error) {
    res.status(503).json({ error: error instanceof Error ? error.message : 'Configuration indisponible.' })
  }
})
app.use('/api/admin', requireAdmin)
app.use('/api/admin/loan', adminLoanRouter)

/** Registered Supabase Auth users: expose identity details only to admins. */
app.get('/api/admin/users', (_req, res) => {
  void (async () => {
    const users: Array<{ id: string; email: string; phone: string; firstName: string; lastName: string; createdAt: string; lastSignInAt: string | null }> = []
    for (let page = 1; page <= 10; page += 1) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
      if (error) {
        res.status(502).json({ error: 'Impossible de charger les comptes Supabase.' })
        return
      }
      for (const user of data.users) {
        const metadata = (user.user_metadata ?? {}) as Record<string, unknown>
        users.push({
          id: user.id,
          email: user.email ?? '',
          phone: user.phone ?? (typeof metadata.phone_number === 'string' ? metadata.phone_number : ''),
          firstName: typeof metadata.first_name === 'string' ? metadata.first_name : '',
          lastName: typeof metadata.last_name === 'string' ? metadata.last_name : '',
          createdAt: user.created_at,
          lastSignInAt: user.last_sign_in_at ?? null,
        })
      }
      if (data.users.length < 1000) break
    }
    res.json({ users })
  })().catch(() => {
    if (!res.headersSent) res.status(502).json({ error: 'Impossible de charger les comptes Supabase.' })
  })
})

/** Read-only platform health for the secured control panel. */
app.get('/api/admin/platform', (_req, res) => {
  void Promise.resolve(supabase.from('loan_payout_profiles').select('account_id', { count: 'exact', head: true })).then(({ error }) => {
    res.json({
      environment: env.NODE_ENV,
      api: 'ok',
      payoutStorage: error ? 'unavailable' : 'ok',
      allowedOriginCount: allowedOrigins.length,
      checkedAt: new Date().toISOString(),
    })
  }).catch(() => {
    if (!res.headersSent) res.status(502).json({ error: 'Impossible de vérifier le stockage de la plateforme.' })
  })
})

app.get('/api/admin/settings', async (_req, res) => {
  try { res.json({ settings: await loadPlatformSettings() }) }
  catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Configuration indisponible.' }) }
})
app.get('/api/admin/wallet/requests', async (req, res) => {
  try {
    const kind = req.query.kind === 'deposit' || req.query.kind === 'withdrawal' ? req.query.kind : undefined
    res.json({ requests: await listWalletRequests(kind) })
  } catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Demandes indisponibles.' }) }
})
app.post('/api/admin/wallet/requests/:id/decision', async (req, res) => {
  const decision = req.body?.decision === 'approved' || req.body?.decision === 'rejected' ? req.body.decision : null
  if (!decision) { res.status(400).json({ error: 'Décision invalide.' }); return }
  try {
    const result = await resolveWalletRequest(req.params.id, decision, String(req.body?.note ?? ''))
    if (result.request.kind === 'deposit' && result.request.account_id) await refreshAccountDebts(result.request.account_id)
    res.json(result)
  } catch (error) { res.status(409).json({ error: error instanceof Error ? error.message : 'Impossible de traiter la demande.' }) }
})
app.get('/api/admin/wallet/transactions', async (_req, res) => {
  try { res.json({ transactions: await listWalletTransactions() }) }
  catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Transactions indisponibles.' }) }
})
app.put('/api/admin/settings', async (req, res) => {
  try { res.json({ settings: await savePlatformSettings(req.body as PlatformSettings) }) }
  catch (error) { res.status(400).json({ error: error instanceof Error ? error.message : 'Configuration invalide.' }) }
})
app.post('/api/admin/security/key', async (req, res) => {
  const nextKey = String(req.body?.newKey ?? '')
  if (nextKey.length < 16 || nextKey.length > 200) { res.status(400).json({ error: 'La clé doit contenir entre 16 et 200 caractères.' }); return }
  try {
    await rotateAdminKey(nextKey)
    res.json({ ok: true, message: 'Clé modifiée. Les sessions utilisant l’ancienne clé sont immédiatement déconnectées.' })
  } catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Rotation impossible.' }) }
})

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route inconnue' })
})

// Purge périodique des sessions applicatives expirées.
const sweeper = setInterval(() => {
  sweepSessions()
}, 15 * 60 * 1000)
sweeper.unref?.()

const port = env.PORT
Promise.all([loadPersistedApplications()])
  .then(() => {
    app.listen(port, () => {
      console.log(`cryptoloan-api à l'écoute sur le port ${port}`)
    })
  })
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
