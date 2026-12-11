import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { allowedOrigins, env } from './env.js'
import { withSession } from './http.js'
import { supabase } from './supabase.js'
import { adminRouter, gameRouter } from './game/routes.js'
import { adminLoanRouter, loanRouter } from './loan/routes.js'
import { loadPersistedApplications } from './loan/applications.js'
import { sweepSessions } from './game/sessions.js'
import { loadPersistedGameConfig } from './game/config.js'
import { persistRegisteredCatalog } from './game/catalog.js'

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
app.use(['/api/game', '/api/loan'], (req, res, next) => {
  withSession(req, res).then(
    () => next(),
    (error) => next(error),
  )
})

app.use('/api/game', gameRouter)
app.use('/api/admin', adminRouter)
app.use('/api/loan', loanRouter)
app.use('/api/admin/loan', adminLoanRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route inconnue' })
})

// Purge périodique des sessions de jeu expirées.
const sweeper = setInterval(() => {
  sweepSessions()
}, 15 * 60 * 1000)
sweeper.unref?.()

const port = env.PORT
Promise.all([loadPersistedGameConfig(), persistRegisteredCatalog(), loadPersistedApplications()])
  .then(() => {
    app.listen(port, () => {
      console.log(`cryptoloan-api à l'écoute sur le port ${port}`)
    })
  })
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
