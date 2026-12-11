/**
 * Routes du jeu.
 *
 * Deux espaces :
 *   - /api/game/*    : le front du jeu (état, tours, séquences, transferts,
 *                      payout, retraits, dépôts, support) ;
 *   - /api/admin/*   : l'administration (cadeaux de super combo, remise à
 *                      positif du solde, demandes de paiement, réglages).
 *                      Protégées par une clé serveur, jamais exposées au front.
 */

import { Router, type Request, type Response, type NextFunction } from 'express'
import { env } from '../env.js'
import { supabase } from '../supabase.js'
import { publicConfig, updateConfig } from './config.js'
import {
  GameError,
  confirmAge,
  grantComboCredits,
  playSpin,
  resolveNegativeBalance,
  selfExclude,
  snapshot,
  startSequence,
  submitPendingCombo,
  symbolCatalog,
  transfer,
} from './engine.js'
import {
  PaymentError,
  addSupportMessage,
  listSupportMessages,
  requestDeposit,
  requestWithdrawal,
  resolvePaymentRequest,
  setPayoutSettings,
} from './payments.js'
import {
  ensureSession,
  findSessionById,
  listSessions,
  type GameSession,
} from './sessions.js'

const SESSION_COOKIE = 'cl_session'

function readCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.cookie
  if (!raw) return undefined
  for (const part of raw.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

function withSession(req: Request, res: Response): GameSession {
  const session = ensureSession(readCookie(req, SESSION_COOKIE))
  res.cookie(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  })
  return session
}

/** Enveloppe d'erreur : les messages du moteur sont déjà lisibles par le joueur. */
function handle(fn: (req: Request, res: Response) => void) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      fn(req, res)
    } catch (error) {
      if (error instanceof GameError || error instanceof PaymentError) {
        res.status(error.status).json({ error: error.message, code: error.code })
        return
      }
      next(error)
    }
  }
}

/* ── Espace joueur ──────────────────────────────────────────────── */

export const gameRouter = Router()

gameRouter.get(
  '/config',
  handle((_req, res) => {
    res.json({ config: publicConfig(), symbols: symbolCatalog() })
  }),
)

gameRouter.get(
  '/session',
  handle((req, res) => {
    const session = withSession(req, res)
    res.json({ session: snapshot(session) })
  }),
)

gameRouter.post(
  '/age',
  handle((req, res) => {
    const session = withSession(req, res)
    confirmAge(session)
    res.json({ session: snapshot(session) })
  }),
)

gameRouter.post(
  '/transfer',
  handle((req, res) => {
    const session = withSession(req, res)
    const amount = transfer(session, Number(req.body?.amount))
    res.json({ amount, session: snapshot(session) })
  }),
)

gameRouter.post(
  '/sequence/start',
  handle((req, res) => {
    const session = withSession(req, res)
    startSequence(session)
    res.json({ session: snapshot(session) })
  }),
)

gameRouter.post(
  '/spin',
  handle((req, res) => {
    const session = withSession(req, res)
    const tierId = typeof req.body?.tierId === 'string' ? req.body.tierId : undefined
    const outcome = playSpin(session, tierId)
    res.json({
      ...outcome,
      result: outcome.result,
      session: snapshot(session),
    })
  }),
)

/** Validation d'un super combo en attente (solde remis à positif). */
gameRouter.post(
  '/combo/submit',
  handle((req, res) => {
    const session = withSession(req, res)
    const outcome = submitPendingCombo(session)
    res.json({ ...outcome, session: snapshot(session) })
  }),
)

/* ── Payout, retraits et dépôts ─────────────────────────────────── */

gameRouter.put(
  '/payout',
  handle((req, res) => {
    const session = withSession(req, res)
    const payout = setPayoutSettings(
      session,
      String(req.body?.address ?? ''),
      String(req.body?.password ?? ''),
    )
    res.json({ payout, session: snapshot(session) })
  }),
)

gameRouter.post(
  '/withdraw',
  handle((req, res) => {
    const session = withSession(req, res)
    const request = requestWithdrawal(
      session,
      Number(req.body?.amount),
      String(req.body?.password ?? ''),
    )
    res.json({ request, session: snapshot(session) })
  }),
)

gameRouter.post(
  '/deposit',
  handle((req, res) => {
    const session = withSession(req, res)
    const request = requestDeposit(session, Number(req.body?.amount))
    res.json({ request, session: snapshot(session) })
  }),
)

/* ── Support ────────────────────────────────────────────────────── */

gameRouter.post(
  '/support/message',
  handle((req, res) => {
    const session = withSession(req, res)
    const message = addSupportMessage(session, String(req.body?.text ?? ''), 'player')
    res.json({ message, messages: listSupportMessages(session) })
  }),
)

gameRouter.get(
  '/support/messages',
  handle((req, res) => {
    const session = withSession(req, res)
    res.json({ messages: listSupportMessages(session) })
  }),
)

gameRouter.post(
  '/self-exclude',
  handle((req, res) => {
    const session = withSession(req, res)
    selfExclude(session, Number(req.body?.durationMs) || 24 * 60 * 60 * 1000)
    res.json({ session: snapshot(session) })
  }),
)

/* ── Espace administration ──────────────────────────────────────── */

export const adminRouter = Router()

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const key = req.header('x-admin-key')
  if (!env.ADMIN_KEY) {
    res.status(503).json({ error: 'Administration non configurée sur cette instance.' })
    return
  }
  if (!key || key !== env.ADMIN_KEY) {
    res.status(401).json({ error: 'Clé d’administration invalide.' })
    return
  }
  next()
}

adminRouter.use(requireAdmin)

/** Comptes Auth, y compris ceux dont l'adresse e-mail reste à confirmer. */
adminRouter.get('/users', async (_req, res, next) => {
  try {
    const users = []
    const perPage = 100
    let page = 1

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
      if (error) throw error
      users.push(...data.users)
      if (data.users.length < perPage) break
      page += 1
    }

    res.json({
      users: users
        .filter((user) => !user.is_anonymous)
        .map((user) => {
          const metadata = user.user_metadata ?? {}
          return {
            id: user.id,
            email: user.email ?? '',
            phone: typeof metadata.phone_number === 'string' ? metadata.phone_number : '',
            firstName: typeof metadata.first_name === 'string' ? metadata.first_name : '',
            lastName: typeof metadata.last_name === 'string' ? metadata.last_name : '',
            createdAt: user.created_at,
            emailConfirmedAt: user.email_confirmed_at ?? null,
            lastSignInAt: user.last_sign_in_at ?? null,
          }
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    })
  } catch (error) {
    next(error)
  }
})

/** Liste des sessions (administration / service client). */
adminRouter.get(
  '/game/sessions',
  handle((_req, res) => {
    res.json({ sessions: listSessions() })
  }),
)

/**
 * Cadeau d'un super combo à un joueur, avec le tour de la séquence où il
 * entre en action et le palier choisi.
 */
adminRouter.post(
  '/game/grant-combo',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const count = Number(req.body?.count ?? 1)
    const turn = Number(req.body?.turn ?? 0)
    const tierId =
      typeof req.body?.tierId === 'string'
        ? (req.body.tierId as 'mini' | 'minor' | 'major' | 'grand')
        : undefined
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const result = grantComboCredits(session, count, { turn, tierId })
    res.json({ sessionId: session.id, ...result })
  }),
)

/**
 * Remise à positif du solde d'un joueur bloqué : c'est cette action qui
 * débloque la validation du super combo en attente.
 */
adminRouter.post(
  '/game/resolve-negative',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const amount = Number(req.body?.amount ?? 0)
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const result = resolveNegativeBalance(session, amount)
    res.json({ sessionId: session.id, ...result, session: snapshot(session) })
  }),
)

/** Traitement d'une demande de dépôt ou de retrait. */
adminRouter.post(
  '/game/request',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const requestId = typeof req.body?.requestId === 'string' ? req.body.requestId : ''
    const status = req.body?.status === 'approved' ? 'approved' : 'rejected'
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const request = resolvePaymentRequest(
      session,
      requestId,
      status,
      typeof req.body?.note === 'string' ? req.body.note : undefined,
    )
    res.json({ request, session: snapshot(session) })
  }),
)

/** Réponse de l'administration dans la messagerie du support. */
adminRouter.post(
  '/support/reply',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const message = addSupportMessage(session, String(req.body?.text ?? ''), 'agent')
    res.json({ message, messages: listSupportMessages(session) })
  }),
)

/** Réglage des paramètres du jeu : mise, paliers, profits, séquences, support. */
adminRouter.patch(
  '/game/config',
  handle((req, res) => {
    updateConfig(req.body)
    res.json({ config: publicConfig() })
  }),
)

adminRouter.get(
  '/game/config',
  handle((_req, res) => {
    res.json({ config: publicConfig() })
  }),
)
