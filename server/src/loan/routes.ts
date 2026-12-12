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

import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import { loadPlatformSettings, requireAdmin } from '../admin-settings.js'
import { handle, sessionOf } from '../http.js'
import { authorizePayout, findSessionById, setPayoutSettings, type UserSession } from '../sessions.js'
import { getWallet, submitWalletRequest, creditLoanToWallet, recordExternalLoanRepayment } from '../wallet.js'
import {
  activeLoanView,
  attachDocument,
  completeWorkflowStep,
  creditProfile,
  createApplication,
  decideApplication,
  findApplication,
  findApplicationForSession,
  listApplications,
  listApplicationsFor,
  listAllApplications,
  loanView,
  loanAccountSummary,
  markNotificationsRead,
  persistApplication,
  requestDocument,
  refreshAccountDebts,
  refreshPersistedApplication,
  requestLoanRepayment,
  requestCollateralEvidence,
  resolveLoanRepayment,
  resolveCollateralEvidence,
} from './applications.js'
import { MAX_DOCUMENT_BYTES, readDocument, writeDocument } from './documents.js'
import { clientPayoutView, loadPayoutProfile, savePayoutProfile } from './payout-profiles.js'
import { LOAN_ASSETS, LOAN_LIMITS, quoteLoan } from './grid.js'

/** Session de la requête : elle a déjà été résolue et rattachée au compte
 *  authentifié par le middleware de `server/src/index.ts`. */
function withSession(req: Request, res: Response): UserSession {
  return sessionOf(req, res)
}

/** Gestion des téléversements : un seul fichier, 5 Mo maximum, en mémoire. */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1 },
})

/* ── Espace joueur ──────────────────────────────────────────────── */

export const loanRouter = Router()

loanRouter.get('/session', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) {
    res.status(401).json({ error: 'Connectez-vous pour consulter les paramètres de versement.', code: 'AUTHENTICATION_REQUIRED' })
    return
  }
  session.payout = await loadPayoutProfile(session.account.id)
  res.json({ session: { payout: clientPayoutView(session.payout) } })
}))

loanRouter.get('/payout', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) {
    res.status(401).json({ error: 'Connectez-vous pour consulter les paramètres de versement.', code: 'AUTHENTICATION_REQUIRED' })
    return
  }
  session.payout = await loadPayoutProfile(session.account.id)
  res.json({ payout: clientPayoutView(session.payout) })
}))

loanRouter.get('/profile', handle((req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) {
    res.status(401).json({ error: 'Connectez-vous pour consulter votre profil de crédit.', code: 'AUTHENTICATION_REQUIRED' })
    return
  }
  res.json({ profile: creditProfile(session.account.id) })
}))

loanRouter.put('/payout', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) {
    res.status(401).json({ error: 'Connectez-vous pour enregistrer vos paramètres de versement.', code: 'AUTHENTICATION_REQUIRED' })
    return
  }
  const methodId = String(req.body?.methodId ?? '')
  const methods = (await loadPlatformSettings()).payoutMethods
  if (!methods.some((method) => method.id === methodId && method.active)) {
    res.status(400).json({ error: 'Ce moyen de versement est désactivé ou indisponible.' })
    return
  }
  const payout = setPayoutSettings(session, methodId, String(req.body?.address ?? ''), String(req.body?.password ?? ''))
  await savePayoutProfile(session.account.id, session.payout)
  res.json({ payout })
}))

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
  handle(async (req, res) => {
    const session = withSession(req, res)
    const accountId = session.account?.id ?? null
    const records = listApplicationsFor(session.id, accountId)
    if (accountId) await refreshAccountDebts(accountId)
    const applications = records.map(loanView)
    const loan = activeLoanView(session.id, accountId)
    const wallet = accountId ? await getWallet(accountId) : null
    const account = accountId ? { ...loanAccountSummary(session.id, accountId), availableBalance: wallet?.availableBalance ?? 0, balance: wallet?.balance ?? 0, pendingPayout: wallet?.reservedWithdrawals ?? 0, amountDue: wallet?.amountDue ?? 0, walletRequests: wallet?.requests ?? [], walletTransactions: wallet?.transactions ?? [] } : null
    const unread = markNotificationsRead(session.id, accountId)
    await Promise.all(records.map(persistApplication))
    res.json({ applications, loan, unread, account })
  }),
)

loanRouter.post('/wallet/deposits', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) { res.status(401).json({ error: 'Connectez-vous pour demander un dépôt.' }); return }
  const request = await submitWalletRequest({ accountId: session.account.id, kind: 'deposit', amount: Number(req.body?.amount), methodId: String(req.body?.methodId ?? ''), reference: String(req.body?.reference ?? '') })
  res.json({ request })
}))

loanRouter.post('/wallet/withdrawals', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) { res.status(401).json({ error: 'Connectez-vous pour demander un retrait.' }); return }
  session.payout = await loadPayoutProfile(session.account.id)
  const payout = authorizePayout(session, String(req.body?.password ?? ''))
  const request = await submitWalletRequest({ accountId: session.account.id, kind: 'withdrawal', amount: Number(req.body?.amount), methodId: payout.methodId, reference: String(req.body?.reference ?? ''), destination: payout.address })
  res.json({ request })
}))

/** Envoi d'une demande : le client remplit et confirme en une seule fois. */
loanRouter.post(
  '/applications',
  upload.fields([
    { name: 'identityDocument', maxCount: 1 },
    { name: 'proofOfAddress', maxCount: 1 },
  ]),
  handle(async (req, res) => {
    const session = withSession(req, res)
    if (!session.account?.id) {
      res.status(401).json({ error: 'Connectez-vous pour conserver et suivre votre demande de prêt.', code: 'AUTHENTICATION_REQUIRED' })
      return
    }
    const files = req.files as Record<string, Express.Multer.File[]> | undefined
    const identityDocument = files?.identityDocument?.[0]
    const proofOfAddress = files?.proofOfAddress?.[0]
    if (!identityDocument || !proofOfAddress) {
      res.status(400).json({ error: 'Ajoutez une pièce d’identité et un justificatif de domicile pour soumettre le dossier.', code: 'KYC_DOCUMENTS_REQUIRED' })
      return
    }
    let applicant = req.body?.applicant
    if (typeof applicant === 'string') {
      try { applicant = JSON.parse(applicant) } catch {
        res.status(400).json({ error: 'Les informations du demandeur sont invalides.', code: 'APPLICANT_DETAILS_INVALID' })
        return
      }
    }
    const application = createApplication(session, {
      amount: Number(req.body?.amount),
      months: Number(req.body?.months),
      collateralSymbol: String(req.body?.collateralSymbol ?? ''),
      purpose: typeof req.body?.purpose === 'string' ? req.body.purpose : undefined,
      applicant,
    })
    for (const [field, file] of [
      ['identity', identityDocument],
      ['proof_of_address', proofOfAddress],
    ] as const) {
      const slot = application.documents.find((document) => document.kind === field)
      if (!slot) continue
      const stored = await writeDocument({
        applicationId: application.id,
        documentId: slot.id,
        originalName: file.originalname,
        mimeType: file.mimetype,
        buffer: file.buffer,
      })
      attachDocument(session, application.id, slot.id, {
        name: stored.name,
        size: stored.size,
        mimeType: stored.mimeType,
        uploadedAt: Date.now(),
        storageKey: stored.storageKey,
      }, session.account?.id)
    }
    await persistApplication(application)
    res.json({
      application: loanView(application),
      loan: activeLoanView(session.id, session.account?.id ?? null),
    })
  }),
)

/** Dépôt d'une pièce dans l'emplacement demandé par l'administration. */
loanRouter.post(
  '/applications/:id/documents',
  upload.single('document'),
  handle(async (req, res) => {
    const session = withSession(req, res)
    const application = findApplicationForSession(
      session.id,
      req.params.id,
      session.account?.id ?? null,
    )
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
    }, session.account?.id)
    await persistApplication(updated)

    res.json({
      application: loanView(updated),
      loan: activeLoanView(session.id, session.account?.id ?? null),
    })
  }),
)

/** Dépôt de la garantie : c'est ce qui ouvre le retrait du montant du prêt. */
loanRouter.post(
  '/applications/:id/collateral',
  handle(async (req, res) => {
    const session = withSession(req, res)
    if (!session.account?.id) {
      res.status(401).json({ error: 'Connectez-vous pour soumettre une preuve de garantie.', code: 'AUTHENTICATION_REQUIRED' })
      return
    }
    const application = requestCollateralEvidence(session.id, session.account.id, req.params.id, {
      units: Number(req.body?.units),
      network: String(req.body?.network ?? ''),
      reference: String(req.body?.reference ?? ''),
    })
    await persistApplication(application)
    res.json({ application: loanView(application), loan: activeLoanView(session.id, session.account.id) })
  }),
)

loanRouter.post('/applications/:id/repayment', handle(async (req, res) => {
  const session = withSession(req, res)
  if (!session.account?.id) {
    res.status(401).json({ error: 'Connectez-vous pour enregistrer un remboursement.', code: 'AUTHENTICATION_REQUIRED' })
    return
  }
  const application = requestLoanRepayment(
    session.id,
    session.account.id,
    req.params.id,
    String(req.body?.reference ?? ''),
    typeof req.body?.note === 'string' ? req.body.note : undefined,
  )
  await persistApplication(application)
  res.json({ application: loanView(application), account: loanAccountSummary(session.id, session.account.id) })
}))

/** Téléchargement d'une pièce : le client voit ses propres documents. */
loanRouter.get(
  '/documents/:documentId',
  handle(async (req, res) => {
    const session = withSession(req, res)
    const application = listApplicationsFor(
      session.id,
      session.account?.id ?? null,
    ).find((a) => a.documents.some((d) => d.id === req.params.documentId))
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
        accountId: app.accountId,
        /** Compte authentifié du client, s'il s'est connecté. */
        account: session?.account
          ? { id: session.account.id, email: session.account.email, phone: session.account.phone }
          : null,
        client: session
          ? {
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
  handle(async (req, res) => {
    const decision =
      req.body?.decision === 'approved' || req.body?.decision === 'rejected'
        ? req.body.decision
        : 'needs_documents'
    const application = decideApplication(
      req.params.id,
      req.params.id,
      decision,
      typeof req.body?.note === 'string' ? req.body.note : undefined,
    )
    await persistApplication(application)
    res.json({ application: loanView(application) })
  }),
)

/** Demande d'une pièce supplémentaire. */
adminLoanRouter.post(
  '/applications/:id/documents',
  handle(async (req, res) => {
    const application = requestDocument(
      req.params.id,
      req.params.id,
      String(req.body?.label ?? ''),
      req.body?.required !== false,
      req.body?.applicationStep === 1 || req.body?.applicationStep === 2
        ? req.body.applicationStep
        : 3,
    )
    await persistApplication(application)
    res.json({ application: loanView(application) })
  }),
)

/** Validation des étapes cash-out par l'administration, sans saut d'étape. */
adminLoanRouter.post(
  '/applications/:id/workflow',
  handle(async (req, res) => {
    const application = completeWorkflowStep(
      req.params.id,
      req.params.id,
      Number(req.body?.completedStep),
      typeof req.body?.note === 'string' ? req.body.note : undefined,
    )
    await persistApplication(application)
    res.json({ application: loanView(application) })
  }),
)

/** Crédit atomique du prêt sur le solde unique du compte. */
adminLoanRouter.post(
  '/applications/:id/disbursement',
  handle(async (req, res) => {
    const application = findApplication(req.params.id)
    if (!application?.accountId) { res.status(404).json({ error: 'Demande liée à aucun compte utilisateur.', code: 'APPLICATION_ACCOUNT_UNKNOWN' }); return }
    const result = await creditLoanToWallet(application.id)
    const refreshed = await refreshPersistedApplication(application.id)
    res.json({ application: loanView(refreshed ?? application), balance: result.balanceCents / 100 })
  }),
)

adminLoanRouter.post('/applications/:id/repayment', handle(async (req, res) => {
  const decision = req.body?.decision === 'confirmed' ? 'confirmed' : req.body?.decision === 'rejected' ? 'rejected' : null
  if (!decision) {
    res.status(400).json({ error: 'Choisissez de confirmer ou de refuser le remboursement.', code: 'REPAYMENT_DECISION_INVALID' })
    return
  }
  const application = resolveLoanRepayment(
    req.params.id,
    decision,
    typeof req.body?.note === 'string' ? req.body.note : undefined,
  )
  await persistApplication(application)
  if (decision === 'confirmed') {
    await recordExternalLoanRepayment(application)
    await refreshAccountDebts(application.accountId ?? '')
  }
  res.json({ application: loanView(application) })
}))

adminLoanRouter.post('/applications/:id/credit', handle(async (req, res) => {
  const application = findApplication(req.params.id)
  if (!application || !application.accountId) { res.status(404).json({ error: 'Demande liée à aucun compte utilisateur.', code: 'APPLICATION_ACCOUNT_UNKNOWN' }); return }
  const credited = await creditLoanToWallet(application.id)
  await refreshPersistedApplication(application.id)
  res.json({ application: loanView(application), balance: credited.balanceCents / 100 })
}))

adminLoanRouter.post('/applications/:id/collateral', handle(async (req, res) => {
  const decision = req.body?.decision === 'confirmed' ? 'confirmed' : req.body?.decision === 'rejected' ? 'rejected' : null
  if (!decision) {
    res.status(400).json({ error: 'Choisissez de confirmer ou de refuser la preuve de garantie.', code: 'COLLATERAL_DECISION_INVALID' })
    return
  }
  const application = resolveCollateralEvidence(req.params.id, decision, typeof req.body?.note === 'string' ? req.body.note : undefined, Number(req.body?.verifiedValueUsdc))
  await persistApplication(application)
  res.json({ application: loanView(application) })
}))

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
      account: session.account
        ? { id: session.account.id, email: session.account.email, phone: session.account.phone }
        : null,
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
