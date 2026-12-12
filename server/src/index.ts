import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { allowedOrigins, env } from './env.js'
import { withSession } from './http.js'
import { supabase } from './supabase.js'
import { adminLoanRouter, loanRouter } from './loan/routes.js'
import { loadPersistedApplications } from './loan/applications.js'
import { sweepSessions } from './sessions.js'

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
app.use('/api/admin/loan', adminLoanRouter)

/** Registered Supabase Auth users: expose identity details only to admins. */
app.get('/api/admin/users', (req, res) => {
  const suppliedKey = req.header('x-admin-key')
  if (!env.ADMIN_KEY) {
    res.status(503).json({ error: 'Administration non configurée sur cette instance.' })
    return
  }
  if (!suppliedKey || suppliedKey !== env.ADMIN_KEY) {
    res.status(401).json({ error: 'Clé d’administration invalide.' })
    return
  }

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
app.get('/api/admin/platform', (req, res) => {
  const suppliedKey = req.header('x-admin-key')
  if (!env.ADMIN_KEY) {
    res.status(503).json({ error: 'Administration non configurée sur cette instance.' })
    return
  }
  if (!suppliedKey || suppliedKey !== env.ADMIN_KEY) {
    res.status(401).json({ error: 'Clé d’administration invalide.' })
    return
  }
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
