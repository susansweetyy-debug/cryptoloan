import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { allowedOrigins, env } from './env.js'
import { supabase } from './supabase.js'
import { adminRouter, gameRouter } from './game/routes.js'
import { adminLoanRouter, loanRouter } from './loan/routes.js'
import { sweepSessions } from './game/sessions.js'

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
    // Timeout court : la sonde Render doit répondre vite, même si Supabase
    // est injoignable. Sans cela, /health resterait bloqué et Render
    // considérerait le service comme dégradé.
    const { error } = await supabase
      .from('healthcheck')
      .select('id')
      .limit(1)
      .abortSignal(AbortSignal.timeout(3000))

    database = error ? `error: ${error.message}` : 'ok'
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
app.listen(port, () => {
  console.log(`cryptoloan-api à l'écoute sur le port ${port}`)
})
