/**
 * Routes du module de prêt.
 *
 * Deux espaces :
 *   - /api/loan/*        : le client (demande, documents, garantie, retrait) ;
 *   - /api/admin/loan/*  : l'administration (liste, décision, pièces
 *                          complémentaires, téléchargement des pièces).
 *
 * Le client ne décide de rien : il remplit, dépose, et attend. La décision,
 * le déblocage du retrait et les montants sont calculés côté serveur.
 */

import { Router, type NextFunction, type Request, type Response } from 'express'
import multer from 'multer'
import { env } from '../env.js'
import { GameError } from '../game/engine.js'
import { PaymentError, requestWithdrawal } from '../game/payments.js'
import { ensureSession, findSessionById, type GameSession } from '../game/sessions.js'
import {
  activeLoanView,
  attachDocument,
  createApplication,
  decideApplication,
  depositCollateral,
  findApplication,
  findApplicationForSession,
  listApplications,
  listAllApplications,
  loanView,
  markNotificationsRead,
  requestDocument,
  requestLoanWithdrawal,
} from './applications.js'
import { DocumentError, MAX_DOCUMENT_BYTES, readDocument, writeDocument } from './documents.js'
import { LoanError, LOAN_ASSETS, LOAN_LIMITS, quoteLoan } from './grid.js'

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

function handle(fn: (req: Request, res: Response) => void) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      fn(req, res)
    } catch (error) {
      if (
        error instanceof GameError ||
        error instanceof PaymentError ||
        error instanceof LoanError ||
        error instanceof DocumentError
      ) {
        res.status(error.status).json({ error: error.message, code: error.code })
        return
      }
      next(error)
    }
  }
}

/** Gestion des téléversements : un seul fichier, 5 Mo maximum, en mémoire. */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1 },
})

/* ── Espace joueur ──────────────────────────────────────────────── */

export const loanRouter = Router()

/** Grille de prêt : les mêmes valeurs que le simulateur du front. */
loanRouter.get(
  '/grid',
  handle((_req, res) => {
    res.json({ assets: LOAN_ASSETS, limits: LOAN_LIMITS })
  }),
)

/** Toutes les demandes du client + la ligne « Prêt » du compte. */
loanRouter.get(
  '/applications',
  handle((req, res) => {
    const session = withSession(req, res)
    const applications = listApplications(session.id).map(loanView)
    const loan = activeLoanView(session.id)
    const unread = markNotificationsRead(session.id)
    res.json({ applications, loan, unread })
  }),
)

/** Envoi d'une demande : le client remplit et confirme en une seule fois. */
loanRouter.post(
  '/applications',
  handle((req, res) => {
    const session = withSession(req, res)
    const application = createApplication(session, {
      amount: Number(req.body?.amount),
      months: Number(req.body?.months),
      collateralSymbol: String(req.body?.collateralSymbol ?? ''),
      purpose: typeof req.body?.purpose === 'string' ? req.body.purpose : undefined,
    })
    res.json({ application: loanView(application), loan: activeLoanView(session.id) })
  }),
)

/** Dépôt d'une pièce dans l'emplacement demandé par l'administration. */
loanRouter.post(
  '/applications/:id/documents',
  upload.single('document'),
  handle(async (req, res) => {
    const session = withSession(req, res)
    const application = findApplicationForSession(session.id, req.params.id)
    if (!application) {
      res.status(404).json({ error: 'Demande introuvable.', code: 'APPLICATION_UNKNOWN' })
      return
    }
    const slotId = String(req.body?.slotId ?? '')
    const slot = application.documents.find((d) => d.id === slotId)
    if (!slot) {
      res.status(404).json({ error: 'Emplacement de document inconnu.', code: 'DOCUMENT_UNKNOWN' })
      return
    }
    if (!req.file) {
      res.status(400).json({ error: 'Aucun fichier reçu.', code: 'DOCUMENT_MISSING' })
      return
    }

    const stored = await writeDocument({
      applicationId: application.id,
      documentId: slot.id,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      buffer: req.file.buffer,
    })

    const updated = attachDocument(session, application.id, slot.id, {
      name: stored.name,
      size: stored.size,
      mimeType: stored.mimeType,
      uploadedAt: Date.now(),
      storageKey: stored.storageKey,
    })

    res.json({ application: loanView(updated), loan: activeLoanView(session.id) })
  }),
)

/** Dépôt de la garantie : c'est ce qui ouvre le retrait du montant du prêt. */
loanRouter.post(
  '/applications/:id/collateral',
  handle((req, res) => {
    const session = withSession(req, res)
    const result = depositCollateral(session, req.params.id, Number(req.body?.units))
    res.json({
      application: loanView(result.application),
      collateral: result.collateral,
      loan: activeLoanView(session.id),
    })
  }),
)

/** Demande de retrait du montant du prêt (garantie constituée). */
loanRouter.post(
  '/applications/:id/withdrawal',
  handle((req, res) => {
    const session = withSession(req, res)
    const result = requestLoanWithdrawal(
      session,
      req.params.id,
      (target, amount) =>
        requestWithdrawal(target, amount, String(req.body?.password ?? ''), {
          source: 'loan',
          loanApplicationId: req.params.id,
        }),
    )
    res.json({
      application: loanView(result.application),
      request: result.request,
      loan: activeLoanView(session.id),
    })
  }),
)

/** Téléchargement d'une pièce : le client voit ses propres documents. */
loanRouter.get(
  '/documents/:documentId',
  handle(async (req, res) => {
    const session = withSession(req, res)
    const application = listApplications(session.id).find((a) =>
      a.documents.some((d) => d.id === req.params.documentId),
    )
    if (!application) {
      res.status(404).json({ error: 'Document introuvable.', code: 'DOCUMENT_MISSING' })
      return
    }
    const slot = application.documents.find((d) => d.id === req.params.documentId)
    if (!slot?.file) {
      res.status(404).json({ error: 'Document introuvable.', code: 'DOCUMENT_MISSING' })
      return
    }
    const file = await readDocument(slot.file.storageKey)
    res.setHeader('Content-Type', file.mimeType)
    res.setHeader('Content-Disposition', `inline; filename="${file.name}"`)
    res.send(file.buffer)
  }),
)

/** Simulation côté serveur : le front ne recalcule rien, il affiche. */
loanRouter.post(
  '/quote',
  handle((req, res) => {
    const quote = quoteLoan({
      amount: Number(req.body?.amount),
      months: Number(req.body?.months),
      symbol: String(req.body?.collateralSymbol ?? ''),
    })
    res.json({ quote })
  }),
)

/* ── Espace administration ──────────────────────────────────────── */

export const adminLoanRouter = Router()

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

adminLoanRouter.use(requireAdmin)

/** Toutes les demandes, avec le rappel de la session cliente. */
adminLoanRouter.get(
  '/applications',
  handle((_req, res) => {
    const applications = listAllApplications().map((app) => {
      const session = findSessionById(app.sessionId)
      return {
        ...loanView(app),
        sessionId: app.sessionId,
        client: session
          ? {
              balance: Math.round(session.balance * 100) / 100,
              wallet: session.wallet.map((h) => ({ symbol: h.symbol, valueUsdc: h.valueUsdc })),
            }
          : null,
      }
    })
    res.json({ applications })
  }),
)

/** Décision : approbation (crédit gelé), refus, ou pièces complémentaires. */
adminLoanRouter.post(
  '/applications/:id/decision',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const decision =
      req.body?.decision === 'approved' || req.body?.decision === 'rejected'
        ? req.body.decision
        : 'needs_documents'
    const application = decideApplication(
      session,
      req.params.id,
      decision,
      typeof req.body?.note === 'string' ? req.body.note : undefined,
    )
    res.json({ application: loanView(application) })
  }),
)

/** Demande d'une pièce supplémentaire. */
adminLoanRouter.post(
  '/applications/:id/documents',
  handle((req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : ''
    const session = findSessionById(sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    const application = requestDocument(
      session,
      req.params.id,
      String(req.body?.label ?? ''),
      req.body?.required !== false,
    )
    res.json({ application: loanView(application) })
  }),
)

/** Téléchargement d'une pièce par l'administration. */
adminLoanRouter.get(
  '/documents/:documentId',
  handle(async (req, res) => {
    const documentId = req.params.documentId
    let slot = null
    for (const app of listAllApplications()) {
      slot = app.documents.find((d) => d.id === documentId) ?? slot
    }
    if (!slot?.file) {
      res.status(404).json({ error: 'Document introuvable.', code: 'DOCUMENT_MISSING' })
      return
    }
    const file = await readDocument(slot.file.storageKey)
    res.setHeader('Content-Type', file.mimeType)
    res.setHeader('Content-Disposition', `inline; filename="${file.name}"`)
    res.send(file.buffer)
  }),
)

/** Vue « ligne Prêt » d'une session (diagnostic rapide). */
adminLoanRouter.get(
  '/sessions/:sessionId',
  handle((req, res) => {
    const session = findSessionById(req.params.sessionId)
    if (!session) {
      res.status(404).json({ error: 'Session introuvable ou expirée.' })
      return
    }
    res.json({
      sessionId: session.id,
      applications: listApplications(session.id).map(loanView),
      loan: activeLoanView(session.id),
    })
  }),
)

/** Détail d'une demande (administration). */
adminLoanRouter.get(
  '/applications/:id',
  handle((req, res) => {
    const application = findApplication(req.params.id)
    if (!application) {
      res.status(404).json({ error: 'Demande introuvable.', code: 'APPLICATION_UNKNOWN' })
      return
    }
    res.json({ application: loanView(application) })
  }),
)
