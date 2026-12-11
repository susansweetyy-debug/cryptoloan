/**
 * Demandes de prêt.
 *
 * Le circuit est intégralement piloté par le serveur : le client ne fait
 * que remplir le formulaire, déposer ses documents, déposer la garantie et
 * demander le retrait. L'administration décide, demande des pièces, et
 * approuve ou refuse.
 *
 * États d'une demande :
 *
 *   submitted         le client a confirmé sa demande, l'administration doit décider
 *   needs_documents   l'administration a demandé des pièces, le client doit les déposer
 *   approved          le montant est crédité mais **gelé** (ligne « Prêt » du compte)
 *   rejected          refusée, le montant n'est jamais crédité
 *
 * Après approbation, le client doit déposer la garantie (le collatéral, au
 * moins égal à montant / LTV). Le retrait du montant du prêt n'est alors
 * possible que si la garantie est constituée.
 */

import { round2, LoanError, LOAN_LIMITS, getAsset, quoteLoan, type LoanQuote } from './grid.js'
import type { GameSession, Holding, PaymentRequest } from '../game/sessions.js'

export type LoanStatus = 'submitted' | 'needs_documents' | 'approved' | 'rejected'

export type LoanDocumentFile = {
  name: string
  size: number
  mimeType: string
  uploadedAt: number
  /** Clé de stockage interne (jamais exposée au client). */
  storageKey: string
}

export type LoanDocumentSlot = {
  id: string
  label: string
  required: boolean
  status: 'pending' | 'uploaded'
  file?: LoanDocumentFile
}

export type LoanNotification = {
  id: string
  kind: 'decision' | 'documents' | 'collateral' | 'withdrawal'
  title: string
  body: string
  createdAt: number
  readAt?: number
}

export type LoanCollateral = {
  symbol: string
  units: number
  /** Valeur de la garantie au prix de l'actif, en USDC. */
  valueUsdc: number
  unitPrice: number
  depositedAt: number
}

export type LoanApplication = {
  id: string
  sessionId: string
  /**
   * Compte authentifié propriétaire de la demande. Renseigné si le client
   * était connecté au moment du dépôt : la demande suit alors le compte,
   * y compris depuis un autre navigateur.
   */
  accountId: string | null
  /** Montant emprunté, en USDC. */
  amount: number
  /** Durée en mois. */
  months: number
  /** Actif bloqué en garantie. */
  collateralSymbol: string
  /** Objet de la demande (facultatif). */
  purpose: string
  /** APR applicable, en %. */
  apr: number
  /** LTV maximal après ajustement de volatilité, en %. */
  ltvMax: number
  /** Seuil de liquidation, en % de LTV. */
  liquidationLtv: number
  /** Mensualité hors frais, en USDC. */
  monthly: number
  /** Capital + intérêts, en USDC. */
  totalDue: number
  /** Valeur de garantie exigée, en USDC. */
  collateralRequired: number
  /** Quantité de garantie exigée, dans l'unité de l'actif. */
  collateralUnitsRequired: number
  status: LoanStatus
  documents: LoanDocumentSlot[]
  notifications: LoanNotification[]
  /** Montant crédité au compte et gelé (0 tant que le prêt n'est pas approuvé). */
  frozenAmount: number
  /** Garantie effectivement déposée. */
  collateral: LoanCollateral | null
  /** Le retrait est possible : approbation + garantie constituée. */
  withdrawalEnabled: boolean
  /** Demande de retrait en cours (montant réservé). */
  withdrawalRequestId: string | null
  createdAt: number
  updatedAt: number
  decidedAt?: number
  decisionNote?: string
  history: { at: number; label: string }[]
}

const applications = new Map<string, LoanApplication>()
const bySession = new Map<string, string[]>()
/** Index par compte : les demandes suivent le client d'un appareil à l'autre. */
const byAccount = new Map<string, string[]>()

/* ── Formatage ─────────────────────────────────────────────────────── */

const usdcFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const unitsFormatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 8 })

/** Montant en USDC, au format français. */
export function formatUsdc(value: number): string {
  return `${usdcFormatter.format(value)} USDC`
}

/** Quantité d'actif, au format français. */
export function formatUnits(value: number): string {
  return unitsFormatter.format(Number(value.toFixed(8)))
}

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function notify(
  app: LoanApplication,
  kind: LoanNotification['kind'],
  title: string,
  body: string,
): LoanNotification {
  const notification: LoanNotification = {
    id: newId('ntf'),
    kind,
    title,
    body,
    createdAt: Date.now(),
  }
  app.notifications.unshift(notification)
  return notification
}

function track(app: LoanApplication, label: string): void {
  app.updatedAt = Date.now()
  app.history.push({ at: app.updatedAt, label })
}

/* ── Création ──────────────────────────────────────────────────────── */

/**
 * Crée une demande à partir du formulaire du client. La demande part
 * immédiatement à l'administration : le client n'a pas à la confirmer une
 * seconde fois.
 */
export function createApplication(
  session: GameSession,
  input: { amount: number; months: number; collateralSymbol: string; purpose?: string },
): LoanApplication {
  const asset = getAsset(input.collateralSymbol)
  if (!asset) {
    throw new LoanError('ASSET_UNKNOWN', 'Collatéral inconnu.', 400)
  }
  const amount = Number(input.amount)
  const months = Number(input.months)
  if (!Number.isFinite(amount) || amount < LOAN_LIMITS.minAmountUsdc) {
    throw new LoanError(
      'AMOUNT_TOO_LOW',
      `Le montant minimum du prêt est de ${LOAN_LIMITS.minAmountUsdc} USDC.`,
    )
  }
  if (amount > LOAN_LIMITS.maxAmountUsdc) {
    throw new LoanError(
      'AMOUNT_TOO_HIGH',
      `Le montant maximum du prêt est de ${LOAN_LIMITS.maxAmountUsdc} USDC.`,
    )
  }
  if (!Number.isFinite(months) || months < LOAN_LIMITS.minMonths || months > LOAN_LIMITS.maxMonths) {
    throw new LoanError(
      'DURATION_INVALID',
      `La durée doit être comprise entre ${LOAN_LIMITS.minMonths} et ${LOAN_LIMITS.maxMonths} mois.`,
    )
  }

  const quote = quoteLoan({ amount, months, symbol: asset.symbol })

  const app: LoanApplication = {
    id: newId('loan'),
    sessionId: session.id,
    accountId: session.account?.id ?? null,
    amount: quote.amount,
    months: quote.months,
    collateralSymbol: quote.symbol,
    purpose: String(input.purpose ?? '').trim().slice(0, 300),
    apr: quote.apr,
    ltvMax: quote.ltvMax,
    liquidationLtv: quote.liquidationLtv,
    monthly: quote.monthly,
    totalDue: quote.totalDue,
    collateralRequired: quote.collateralValue,
    collateralUnitsRequired: quote.collateralUnits,
    status: 'submitted',
    documents: [],
    notifications: [],
    frozenAmount: 0,
    collateral: null,
    withdrawalEnabled: false,
    withdrawalRequestId: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    history: [{ at: Date.now(), label: 'Demande envoyée' }],
  }

  applications.set(app.id, app)
  const list = bySession.get(session.id) ?? []
  list.unshift(app.id)
  bySession.set(session.id, list)

  if (app.accountId) {
    const accountList = byAccount.get(app.accountId) ?? []
    accountList.unshift(app.id)
    byAccount.set(app.accountId, accountList)
  }

  notify(
    app,
    'decision',
    'Demande de prêt transmise',
    `Votre demande de ${formatUsdc(quote.amount)} sur ${quote.months} mois a été transmise à l'administration.`,
  )

  return app
}

/* ── Lecture ───────────────────────────────────────────────────────── */

export function listApplications(sessionId: string): LoanApplication[] {
  const ids = bySession.get(sessionId) ?? []
  return ids
    .map((id) => applications.get(id))
    .filter((a): a is LoanApplication => Boolean(a))
}

/**
 * Demandes visibles par le client : celles de sa session, plus celles
 * rattachées à son compte — déposées depuis un autre navigateur.
 */
export function listApplicationsFor(
  sessionId: string,
  accountId?: string | null,
): LoanApplication[] {
  if (!accountId) return listApplications(sessionId)
  const ids = new Set(bySession.get(sessionId) ?? [])
  for (const id of byAccount.get(accountId) ?? []) ids.add(id)
  return [...ids]
    .map((id) => applications.get(id))
    .filter((a): a is LoanApplication => Boolean(a))
    .sort((a, b) => b.createdAt - a.createdAt)
}

export function findApplication(id: string): LoanApplication | undefined {
  return applications.get(id)
}

/** Toutes les demandes, tous clients confondus (administration). */
export function listAllApplications(): LoanApplication[] {
  return [...applications.values()].sort((a, b) => b.createdAt - a.createdAt)
}

export function findApplicationForSession(
  sessionId: string,
  id: string,
  accountId?: string | null,
): LoanApplication | undefined {
  const app = applications.get(id)
  if (!app) return undefined
  if (app.sessionId === sessionId) return app
  if (accountId && app.accountId === accountId) return app
  return undefined
}

/** Vue destinée au client. */
export function loanView(app: LoanApplication) {
  return {
    id: app.id,
    amount: app.amount,
    months: app.months,
    collateralSymbol: app.collateralSymbol,
    purpose: app.purpose,
    apr: app.apr,
    ltvMax: app.ltvMax,
    liquidationLtv: app.liquidationLtv,
    monthly: app.monthly,
    totalDue: app.totalDue,
    collateralRequired: app.collateralRequired,
    collateralUnitsRequired: app.collateralUnitsRequired,
    status: app.status,
    documents: app.documents.map((d) => ({
      id: d.id,
      label: d.label,
      required: d.required,
      status: d.status,
      file: d.file
        ? {
            name: d.file.name,
            size: d.file.size,
            mimeType: d.file.mimeType,
            uploadedAt: d.file.uploadedAt,
          }
        : null,
    })),
    notifications: app.notifications,
    frozenAmount: app.frozenAmount,
    collateral: app.collateral,
    withdrawalEnabled: app.withdrawalEnabled,
    withdrawalRequestId: app.withdrawalRequestId,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
    decidedAt: app.decidedAt,
    decisionNote: app.decisionNote,
    history: app.history,
  }
}

/** Vue destinée à l'administration. */
export function adminLoanView(app: LoanApplication) {
  return {
    ...loanView(app),
    sessionId: app.sessionId,
    accountId: app.accountId,
  }
}

/**
 * Ligne « Prêt » du compte : récapitulatif de la demande active.
 * `null` si le client n'a aucune demande vivante.
 */
export function activeLoanView(sessionId: string, accountId?: string | null) {
  const apps = listApplicationsFor(sessionId, accountId)
  const active =
    apps.find((a) => a.status === 'approved' && !a.withdrawalRequestId) ?? apps[0] ?? null
  if (!active) return null
  const view = loanView(active)
  return {
    ...view,
    /** Le retrait est ouvert quand la garantie est constituée. */
    canWithdraw: active.status === 'approved' && Boolean(active.collateral) && !active.withdrawalRequestId,
    canDepositCollateral:
      active.status === 'approved' && !active.collateral && !active.withdrawalRequestId,
  }
}

/* ── Administration ────────────────────────────────────────────────── */

/**
 * Décision de l'administration : approbation (crédit gelé), refus, ou
 * demande de pièces complémentaires.
 */
export function decideApplication(
  session: GameSession,
  applicationId: string,
  decision: 'approved' | 'rejected' | 'needs_documents',
  note?: string,
): LoanApplication {
  const app = findApplicationForSession(session.id, applicationId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (app.status === 'approved' || app.status === 'rejected') {
    throw new LoanError('APPLICATION_CLOSED', 'Cette demande a déjà été décidée.', 409)
  }

  const cleanNote = String(note ?? '').trim().slice(0, 600)

  if (decision === 'needs_documents') {
    app.status = 'needs_documents'
    app.decisionNote = cleanNote || undefined
    track(app, 'Pièces complémentaires demandées')
    return app
  }

  app.status = decision
  app.decidedAt = Date.now()
  app.decisionNote = cleanNote || undefined
  app.withdrawalEnabled = false

  if (decision === 'approved') {
    // Le montant est crédité sur la ligne « Prêt » : il est visible mais
    // gelé, donc ni dépensable ni retirable tant que la garantie n'est pas
    // constituée.
    app.frozenAmount = app.amount
    track(app, 'Prêt approuvé — montant gelé')
    notify(
      app,
      'decision',
      'Prêt approuvé',
      `Votre prêt de ${formatUsdc(app.amount)} est approuvé. Le montant est crédité mais gelé : déposez la garantie de ${formatUsdc(
        app.collateralRequired,
      )} pour débloquer le retrait.`,
    )
  } else {
    app.frozenAmount = 0
    track(app, 'Prêt refusé')
    notify(
      app,
      'decision',
      'Prêt refusé',
      cleanNote || 'Votre demande de prêt a été refusée.',
    )
  }

  return app
}

/** L'administration demande une pièce supplémentaire au client. */
export function requestDocument(
  session: GameSession,
  applicationId: string,
  label: string,
  required = true,
): LoanApplication {
  const app = findApplicationForSession(session.id, applicationId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  const clean = String(label ?? '').trim().slice(0, 120)
  if (!clean) {
    throw new LoanError('LABEL_REQUIRED', 'Indiquez le document demandé.', 400)
  }

  const slot: LoanDocumentSlot = {
    id: newId('doc'),
    label: clean,
    required: Boolean(required),
    status: 'pending',
  }
  app.documents.push(slot)
  if (app.status === 'submitted') {
    app.status = 'needs_documents'
  }
  track(app, `Document demandé : ${clean}`)

  notify(
    app,
    'documents',
    'Document demandé',
    `L'administration demande une pièce supplémentaire : ${clean}. Déposez-la depuis « Mes demandes ».`,
  )

  return app
}

/* ── Documents ─────────────────────────────────────────────────────── */

/** Enregistre un téléversement dans l'emplacement demandé. */
export function attachDocument(
  session: GameSession,
  applicationId: string,
  slotId: string,
  file: { name: string; size: number; mimeType: string; uploadedAt: number; storageKey: string },
): LoanApplication {
  const app = findApplicationForSession(session.id, applicationId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  const slot = app.documents.find((d) => d.id === slotId)
  if (!slot) {
    throw new LoanError('DOCUMENT_UNKNOWN', 'Emplacement de document inconnu.', 404)
  }
  slot.file = file
  slot.status = 'uploaded'
  track(app, `Document reçu : ${slot.label}`)

  // Toutes les pièces obligatoires sont là : la demande repasse en attente
  // de décision de l'administration.
  const pending = app.documents.some((d) => d.required && d.status !== 'uploaded')
  if (!pending && app.status === 'needs_documents') {
    app.status = 'submitted'
    track(app, 'Toutes les pièces sont arrivées')
    notify(
      app,
      'documents',
      'Pièces reçues',
      'Toutes les pièces demandées ont été déposées. Votre demande repasse en revue.',
    )
  }

  return app
}

/* ── Garantie ──────────────────────────────────────────────────────── */

/**
 * Dépose la garantie (collatéral) à partir du portefeuille du client.
 * Le retrait du montant du prêt devient possible dès que la garantie
 * atteint la valeur exigée.
 */
export function depositCollateral(
  session: GameSession,
  applicationId: string,
  units: number,
): { application: LoanApplication; collateral: LoanCollateral } {
  const app = findApplicationForSession(session.id, applicationId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (app.status !== 'approved') {
    throw new LoanError('APPLICATION_NOT_APPROVED', "Seul un prêt approuvé peut recevoir une garantie.", 409)
  }
  if (app.collateral) {
    throw new LoanError('COLLATERAL_ALREADY_DEPOSITED', 'La garantie est déjà déposée.', 409)
  }
  if (app.withdrawalRequestId) {
    throw new LoanError('WITHDRAWAL_IN_PROGRESS', 'Le retrait est déjà demandé.', 409)
  }

  const asset = getAsset(app.collateralSymbol)
  if (!asset) {
    throw new LoanError('ASSET_UNKNOWN', 'Collatéral inconnu.', 400)
  }

  const requested = Number(units)
  if (!Number.isFinite(requested) || requested <= 0) {
    throw new LoanError('AMOUNT_INVALID', 'Quantité de garantie invalide.', 400)
  }

  const holding = session.wallet.find((h) => h.symbol === asset.symbol)
  if (!holding) {
    throw new LoanError(
      'COLLATERAL_ASSET_MISSING',
      `Votre portefeuille ne contient pas de ${asset.symbol}.`,
    )
  }

  const unitPrice = asset.priceUsdc
  const value = round2(requested * unitPrice)

  if (requested > holding.amount + 1e-9) {
    throw new LoanError(
      'COLLATERAL_INSUFFICIENT',
      `Portefeuille insuffisant : ${formatUnits(holding.amount)} ${asset.symbol} disponible(s) sur les ${formatUnits(
        app.collateralRequired / unitPrice,
      )} ${asset.symbol} exigés.`,
    )
  }
  if (value < app.collateralRequired - 0.01) {
    throw new LoanError(
      'COLLATERAL_BELOW_REQUIREMENT',
      `Garantie insuffisante : ${formatUsdc(app.collateralRequired)} exigés (${formatUnits(
        app.collateralRequired / unitPrice,
      )} ${asset.symbol}), ${formatUsdc(value)} déposés.`,
    )
  }

  holding.amount = Number((holding.amount - requested).toFixed(8))
  holding.valueUsdc = round2(Math.max(0, holding.valueUsdc - value))

  const collateral: LoanCollateral = {
    symbol: asset.symbol,
    units: requested,
    valueUsdc: value,
    unitPrice,
    depositedAt: Date.now(),
  }
  app.collateral = collateral
  app.withdrawalEnabled = true
  track(app, `Garantie déposée : ${requested} ${asset.symbol} (${value} USDC)`)

  notify(
    app,
    'collateral',
    'Garantie constituée',
    `Votre garantie de ${formatUsdc(value)} est bloquée. Le retrait de ${formatUsdc(
      app.amount,
    )} est désormais possible.`,
  )

  return { application: app, collateral }
}

/* ── Retrait ───────────────────────────────────────────────────────── */

/**
 * Demande de retrait du montant du prêt. Elle n'est possible qu'après
 * approbation **et** dépôt de la garantie.
 *
 * La demande rejoint le circuit de retrait déjà en place (support) : le
 * montant est réservé et l'administration l'envoie vers l'adresse de
 * destination du client.
 */
export function requestLoanWithdrawal(
  session: GameSession,
  applicationId: string,
  makeRequest: (session: GameSession, amount: number) => PaymentRequest,
): { application: LoanApplication; request: PaymentRequest } {
  const app = findApplicationForSession(session.id, applicationId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (app.status !== 'approved') {
    throw new LoanError('APPLICATION_NOT_APPROVED', "Le prêt n'est pas approuvé.", 409)
  }
  if (!app.collateral) {
    throw new LoanError(
      'COLLATERAL_REQUIRED',
      'Déposez la garantie avant de demander le retrait du montant du prêt.',
      409,
    )
  }
  if (app.withdrawalRequestId) {
    throw new LoanError('WITHDRAWAL_ALREADY_REQUESTED', 'Le retrait est déjà demandé.', 409)
  }

  const request = makeRequest(session, app.amount)
  app.withdrawalRequestId = request.id
  app.frozenAmount = 0
  app.withdrawalEnabled = false
  track(app, `Retrait de ${app.amount} USDC demandé`)

  notify(
    app,
    'withdrawal',
    'Retrait demandé',
    `Votre demande de retrait de ${formatUsdc(app.amount)} est enregistrée. Le service client l'envoie vers votre adresse de destination.`,
  )

  return { application: app, request }
}

/** Restitue le montant gelé quand l'administration refuse la demande de retrait. */
export function restoreFrozenAmount(applicationId: string): LoanApplication | undefined {
  const app = applications.get(applicationId)
  if (!app) return undefined
  app.withdrawalRequestId = null
  app.frozenAmount = app.amount
  app.withdrawalEnabled = Boolean(app.collateral)
  track(app, 'Demande de retrait refusée — montant restitué')
  notify(
    app,
    'withdrawal',
    'Retrait refusé',
    'Votre demande de retrait a été refusée : le montant du prêt est de nouveau gelé sur votre compte.',
  )
  return app
}

/** Retrouve la demande à partir d'un identifiant de demande de retrait. */
export function findApplicationByWithdrawalRequest(
  requestId: string,
): LoanApplication | undefined {
  for (const app of applications.values()) {
    if (app.withdrawalRequestId === requestId) return app
  }
  return undefined
}

/** Marque les notifications comme lues. */
export function markNotificationsRead(sessionId: string, accountId?: string | null): number {
  let count = 0
  for (const app of listApplicationsFor(sessionId, accountId)) {
    for (const notification of app.notifications) {
      if (!notification.readAt) {
        notification.readAt = Date.now()
        count += 1
      }
    }
  }
  return count
}

/** Détient une ligne de portefeuille (lecture seule). */
export function holdingOf(session: GameSession, symbol: string): Holding | undefined {
  return session.wallet.find((h) => h.symbol === symbol)
}

export type { LoanQuote }
