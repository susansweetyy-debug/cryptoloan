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
import type { UserSession, Holding, PaymentRequest } from '../sessions.js'
import { supabase } from '../supabase.js'

export type LoanStatus = 'submitted' | 'needs_documents' | 'approved' | 'rejected'
export type LoanProduct = 'starter' | 'growth'
export type RepaymentStatus = 'not_funded' | 'due' | 'pending_review' | 'rejected' | 'repaid'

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
  /** Étape du formulaire de candidature à laquelle la pièce est rattachée. */
  applicationStep: 1 | 2 | 3
  kind: 'identity' | 'proof_of_address' | 'additional'
  required: boolean
  status: 'pending' | 'uploaded'
  file?: LoanDocumentFile
}

export type LoanApplicant = {
  fullName: string
  dateOfBirth: string
  nationality: string
  residenceCountry: string
  addressLine1: string
  addressLine2: string
  city: string
  postalCode: string
  employmentStatus: 'employed' | 'self_employed' | 'unemployed' | 'student' | 'retired'
  profession: string
  employer: string
  monthlyIncome: number
  incomeCurrency: string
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

export type LoanCollateralEvidence = {
  units: number
  network: string
  reference: string
  requestedAt: number
  status: 'pending_review' | 'rejected' | 'confirmed'
  adminNote: string | null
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
  product: LoanProduct
  creditLevelAtApplication: number
  applicant: LoanApplicant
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
  remainingDueCents?: number
  /** Valeur de garantie exigée, en USDC. */
  collateralRequired: number
  /** Quantité de garantie exigée, dans l'unité de l'actif. */
  collateralUnitsRequired: number
  status: LoanStatus
  /** Étape courante du parcours opérationnel (9 = terminé). */
  workflowStep: number
  documents: LoanDocumentSlot[]
  notifications: LoanNotification[]
  /** Montant crédité au compte et gelé (0 tant que le prêt n'est pas approuvé). */
  frozenAmount: number
  /** Garantie effectivement déposée. */
  collateral: LoanCollateral | null
  collateralEvidence: LoanCollateralEvidence | null
  /** Le retrait est possible : approbation + garantie constituée. */
  withdrawalEnabled: boolean
  /** Demande de retrait en cours (montant réservé). */
  withdrawalRequestId: string | null
  withdrawalAddress: string | null
  disbursementReference: string | null
  fundedAt: number | null
  dueAt: number | null
  repaymentStatus: RepaymentStatus
  repaymentReference: string | null
  repaymentNote: string | null
  repaymentRequestedAt: number | null
  repaymentReviewedAt: number | null
  repaymentAdminNote: string | null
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

/** Charge au démarrage les demandes conservées dans Supabase. */
export async function loadPersistedApplications(): Promise<void> {
  const { data, error } = await supabase
    .from('loan_applications')
    .select('payload')
    .order('created_at', { ascending: false })
  if (error) throw new Error(`Impossible de charger les demandes de prêt : ${error.message}`)

  applications.clear()
  bySession.clear()
  byAccount.clear()
  for (const row of data ?? []) {
    const app = row.payload as LoanApplication
    if (!app?.id || !app.sessionId) continue
    app.documents ??= []
    app.notifications ??= []
    app.history ??= []
    app.product ??= 'growth'
    app.creditLevelAtApplication ??= 1
    app.fundedAt ??= null
    app.dueAt ??= null
    app.disbursementReference ??= null
    app.repaymentStatus ??= app.workflowStep >= 9 ? 'due' : 'not_funded'
    app.remainingDueCents ??= app.repaymentStatus === 'repaid' ? 0 : Math.round((app.totalDue ?? 0) * 100)
    if (app.workflowStep >= 9 && !app.fundedAt) {
      app.fundedAt = app.updatedAt || app.createdAt
      const due = new Date(app.fundedAt)
      if (app.product === 'starter') due.setUTCDate(due.getUTCDate() + 7)
      else due.setUTCMonth(due.getUTCMonth() + Math.max(1, app.months || 1))
      app.dueAt ??= due.getTime()
    }
    app.repaymentReference ??= null
    app.repaymentNote ??= null
    app.repaymentRequestedAt ??= null
    app.repaymentReviewedAt ??= null
    app.repaymentAdminNote ??= null
    app.collateralEvidence ??= null
    for (const document of app.documents) {
      document.applicationStep ??= 3
      document.kind ??= 'additional'
    }
    applications.set(app.id, app)
    const sessionApps = bySession.get(app.sessionId) ?? []
    sessionApps.push(app.id)
    bySession.set(app.sessionId, sessionApps)
    if (app.accountId) {
      const accountApps = byAccount.get(app.accountId) ?? []
      accountApps.push(app.id)
      byAccount.set(app.accountId, accountApps)
    }
  }
}

/** Enregistre la demande complète (profil, statut, progression et pièces). */
export async function persistApplication(app: LoanApplication): Promise<void> {
  const { error } = await supabase.from('loan_applications').upsert({
    id: app.id,
    account_id: app.accountId,
    session_id: app.sessionId,
    status: app.status,
    workflow_step: app.workflowStep,
    created_at: new Date(app.createdAt).toISOString(),
    updated_at: new Date(app.updatedAt).toISOString(),
    payload: app,
  })
  if (error) throw new Error(`Impossible d’enregistrer la demande de prêt : ${error.message}`)
}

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
  session: UserSession,
  input: {
    amount: number
    months: number
    collateralSymbol: string
    purpose?: string
    applicant: LoanApplicant
  },
): LoanApplication {
  const accountId = session.account?.id
  if (!accountId) throw new LoanError('AUTHENTICATION_REQUIRED', 'Connectez-vous pour demander un prêt.', 401)
  const profile = creditProfile(accountId)
  if (!profile.canApply) throw new LoanError('ACTIVE_LOAN_EXISTS', 'Remboursez ou terminez votre demande en cours avant d’en déposer une autre.', 409)
  const amount = Number(input.amount)
  const months = Number(input.months)
  let symbol: string
  let quotedAmount: number
  let quotedMonths: number
  let apr: number
  let ltvMax: number
  let liquidationLtv: number
  let monthly: number
  let totalDue: number
  let collateralRequired: number
  let collateralUnitsRequired: number
  if (profile.product === 'starter') {
    if (amount !== 100) throw new LoanError('STARTER_AMOUNT_FIXED', 'Le Starter Loan est fixé à 100 USDC.', 400)
    symbol = 'USDC'; quotedAmount = 100; quotedMonths = 1; apr = 0
    ltvMax = 0; liquidationLtv = 0; monthly = 100; totalDue = 100
    collateralRequired = 0; collateralUnitsRequired = 0
  } else {
    if (!Number.isFinite(amount) || amount < profile.minAmount) {
      throw new LoanError('AMOUNT_TOO_LOW', `Le montant minimum autorisé à votre niveau est de ${profile.minAmount} USDC.`)
    }
    if (amount > profile.maxAmount) {
      throw new LoanError('AMOUNT_TOO_HIGH', `Le plafond actuel de votre niveau est de ${profile.maxAmount} USDC.`)
    }
    if (!Number.isFinite(months) || months < LOAN_LIMITS.minMonths || months > LOAN_LIMITS.maxMonths) {
      throw new LoanError('DURATION_INVALID', `La durée doit être comprise entre ${LOAN_LIMITS.minMonths} et ${LOAN_LIMITS.maxMonths} mois.`)
    }
    const asset = getAsset(input.collateralSymbol)
    if (!asset) throw new LoanError('ASSET_UNKNOWN', 'Collatéral inconnu.', 400)
    const quote = quoteLoan({ amount, months, symbol: asset.symbol })
    symbol = quote.symbol; quotedAmount = quote.amount; quotedMonths = quote.months
    apr = quote.apr; ltvMax = quote.ltvMax; liquidationLtv = quote.liquidationLtv
    monthly = quote.monthly; totalDue = quote.totalDue
    collateralRequired = quote.collateralValue; collateralUnitsRequired = quote.collateralUnits
  }
  const applicant = input.applicant
  const validEmploymentStatuses = ['employed', 'self_employed', 'unemployed', 'student', 'retired']
  if (
    !applicant ||
    !applicant.fullName?.trim() ||
    !applicant.dateOfBirth ||
    !applicant.nationality?.trim() ||
    !applicant.residenceCountry?.trim() ||
    !applicant.addressLine1?.trim() ||
    !applicant.city?.trim() ||
    !applicant.postalCode?.trim() ||
    !applicant.profession?.trim() ||
    !validEmploymentStatuses.includes(applicant.employmentStatus) ||
    !Number.isFinite(Number(applicant.monthlyIncome)) ||
    Number(applicant.monthlyIncome) < 0 ||
    !applicant.incomeCurrency?.trim()
  ) {
    throw new LoanError('APPLICANT_DETAILS_REQUIRED', 'Complétez les informations personnelles, de résidence et de revenus.', 400)
  }
  const dateOfBirth = new Date(`${applicant.dateOfBirth}T00:00:00.000Z`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(applicant.dateOfBirth) ||
    Number.isNaN(dateOfBirth.getTime()) ||
    dateOfBirth.toISOString().slice(0, 10) !== applicant.dateOfBirth
  ) {
    throw new LoanError('DATE_OF_BIRTH_INVALID', 'La date de naissance est invalide.', 400)
  }
  if (dateOfBirth > new Date(Date.now() - 18 * 365.25 * 24 * 60 * 60 * 1000)) {
    throw new LoanError('AGE_REQUIREMENT', 'Vous devez avoir au moins 18 ans pour déposer une demande.', 400)
  }

  const app: LoanApplication = {
    id: newId('loan'),
    sessionId: session.id,
    accountId,
    product: profile.product,
    creditLevelAtApplication: profile.level,
    applicant: {
      ...applicant,
      fullName: applicant.fullName.trim().slice(0, 160),
      nationality: applicant.nationality.trim().slice(0, 80),
      residenceCountry: applicant.residenceCountry.trim().slice(0, 80),
      addressLine1: applicant.addressLine1.trim().slice(0, 200),
      addressLine2: applicant.addressLine2.trim().slice(0, 200),
      city: applicant.city.trim().slice(0, 100),
      postalCode: applicant.postalCode.trim().slice(0, 32),
      profession: applicant.profession.trim().slice(0, 120),
      employer: applicant.employer.trim().slice(0, 160),
      monthlyIncome: Number(applicant.monthlyIncome),
      incomeCurrency: applicant.incomeCurrency.trim().slice(0, 8).toUpperCase(),
    },
    amount: quotedAmount,
    months: quotedMonths,
    collateralSymbol: symbol,
    purpose: String(input.purpose ?? '').trim().slice(0, 300),
    apr,
    ltvMax,
    liquidationLtv,
    monthly,
    totalDue,
    collateralRequired,
    collateralUnitsRequired,
    status: 'submitted',
    workflowStep: 2,
    documents: [
      { id: newId('doc'), label: 'Government-issued identity document', applicationStep: 3, kind: 'identity', required: true, status: 'pending' },
      { id: newId('doc'), label: 'Proof of residential address', applicationStep: 3, kind: 'proof_of_address', required: true, status: 'pending' },
    ],
    notifications: [],
    frozenAmount: 0,
    collateral: null,
    collateralEvidence: null,
    withdrawalEnabled: false,
    withdrawalRequestId: null,
    withdrawalAddress: null,
    disbursementReference: null,
    fundedAt: null,
    dueAt: null,
    repaymentStatus: 'not_funded',
    repaymentReference: null,
    repaymentNote: null,
    repaymentRequestedAt: null,
    repaymentReviewedAt: null,
    repaymentAdminNote: null,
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
    `Votre demande de ${formatUsdc(quotedAmount)} a été transmise à l'administration.`,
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

export type LoanCreditProfile = {
  level: 1 | 2 | 3 | 4
  product: LoanProduct
  minAmount: number
  maxAmount: number
  repaidLoans: number
  canApply: boolean
  activeApplicationId: string | null
}

/** Credit growth is based only on repayments confirmed by an administrator. */
export function creditProfile(accountId: string): LoanCreditProfile {
  const own = [...applications.values()].filter((app) => app.accountId === accountId)
  const repaidLoans = own.filter((app) => app.repaymentStatus === 'repaid').length
  const level = Math.min(4, repaidLoans + 1) as 1 | 2 | 3 | 4
  const active = own.find((app) =>
    app.status === 'submitted' || app.status === 'needs_documents' ||
    (app.status === 'approved' && app.repaymentStatus !== 'repaid'),
  )
  const limits = {
    1: { minAmount: 100, maxAmount: 100 },
    2: { minAmount: 500, maxAmount: 2_000 },
    3: { minAmount: 5_000, maxAmount: 20_000 },
    4: { minAmount: 20_001, maxAmount: 100_000 },
  }[level]
  return {
    level,
    product: level === 1 ? 'starter' : 'growth',
    ...limits,
    repaidLoans,
    canApply: !active,
    activeApplicationId: active?.id ?? null,
  }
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
  const repaymentStatus = app.repaymentStatus === 'due' && app.dueAt && app.dueAt < Date.now()
    ? 'overdue'
    : app.repaymentStatus
  return {
    id: app.id,
    product: app.product,
    creditLevelAtApplication: app.creditLevelAtApplication,
    applicant: app.applicant,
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
    workflowStep: app.workflowStep,
    documents: app.documents.map((d) => ({
      id: d.id,
      label: d.label,
      applicationStep: d.applicationStep,
      kind: d.kind,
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
    collateralEvidence: app.collateralEvidence,
    withdrawalEnabled: app.withdrawalEnabled,
    withdrawalRequestId: app.withdrawalRequestId,
    withdrawalAddress: app.withdrawalAddress,
    disbursementReference: app.disbursementReference,
    fundedAt: app.fundedAt,
    dueAt: app.dueAt,
    remainingDueCents: app.remainingDueCents ?? Math.round(app.totalDue * 100),
    amountDue: repaymentStatus === 'repaid' ? 0 : (app.remainingDueCents ?? Math.round(app.totalDue * 100)) / 100,
    repaymentStatus,
    repaymentReference: app.repaymentReference,
    repaymentNote: app.repaymentNote,
    repaymentRequestedAt: app.repaymentRequestedAt,
    repaymentReviewedAt: app.repaymentReviewedAt,
    repaymentAdminNote: app.repaymentAdminNote,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
    decidedAt: app.decidedAt,
    decisionNote: app.decisionNote,
    history: app.history,
  }
}

/** Reconcile the in-memory application cache with the authoritative debt ledger. */
export async function refreshAccountDebts(accountId: string): Promise<void> {
  const { data, error } = await supabase.from('loan_debts').select('application_id,remaining_due_cents,status,due_at').eq('account_id', accountId)
  if (error) throw new Error('Impossible de synchroniser les dettes du compte.')
  for (const row of data ?? []) {
    const app = applications.get(row.application_id)
    if (!app) continue
    app.remainingDueCents = Number(row.remaining_due_cents)
    app.dueAt = row.due_at ? new Date(row.due_at).getTime() : app.dueAt
    if (row.status === 'paid' || Number(row.remaining_due_cents) === 0) app.repaymentStatus = 'repaid'
    else if (app.repaymentStatus === 'repaid') app.repaymentStatus = 'due'
  }
}

export async function refreshPersistedApplication(applicationId: string): Promise<LoanApplication | undefined> {
  const { data, error } = await supabase.from('loan_applications').select('payload').eq('id', applicationId).maybeSingle()
  if (error) throw new Error('Impossible de recharger la demande de prêt.')
  if (!data?.payload) return undefined
  const fresh = data.payload as LoanApplication
  const existing = applications.get(applicationId)
  if (existing) Object.assign(existing, fresh)
  else applications.set(applicationId, fresh)
  return existing ?? fresh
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
  const active = apps.find((a) => a.status === 'approved' && a.repaymentStatus !== 'repaid') ?? apps[0] ?? null
  if (!active) return null
  const view = loanView(active)
  return {
    ...view,
    /** Le retrait est ouvert quand la garantie est constituée. */
    canWithdraw: active.status === 'approved' && active.workflowStep === 8 && (active.product === 'starter' || Boolean(active.collateral)) && !active.withdrawalRequestId,
    canDepositCollateral:
      active.status === 'approved' && active.product === 'growth' && active.workflowStep === 7 && !active.collateral && !active.withdrawalRequestId,
  }
}

export function loanAccountSummary(sessionId: string, accountId: string) {
  const records = listApplicationsFor(sessionId, accountId)
  const active = records.find((app) => app.status === 'approved' && app.repaymentStatus !== 'repaid') ?? null
  const profile = creditProfile(accountId)
  const availableBalance = records
    .filter((app) => app.status === 'approved' && app.product === 'starter' && !app.withdrawalRequestId && !app.fundedAt && app.repaymentStatus !== 'repaid')
    .reduce((sum, app) => sum + app.amount, 0)
  const pendingPayout = records
    .filter((app) => app.status === 'approved' && app.withdrawalRequestId && !app.fundedAt)
    .reduce((sum, app) => sum + app.amount, 0)
  return {
    availableBalance,
    pendingPayout,
    creditLevel: profile.level,
    creditLimit: profile.maxAmount,
    repaidLoans: profile.repaidLoans,
    canApply: profile.canApply,
    activeLoan: active ? loanView(active) : null,
  }
}

/* ── Administration ────────────────────────────────────────────────── */

/**
 * Décision de l'administration : approbation (crédit gelé), refus, ou
 * demande de pièces complémentaires.
 */
export function decideApplication(
  session: UserSession | string,
  applicationId: string,
  decision: 'approved' | 'rejected' | 'needs_documents',
  note?: string,
): LoanApplication {
  const app = typeof session === 'string'
    ? findApplication(applicationId)
    : findApplicationForSession(session.id, applicationId)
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

  if (decision === 'approved' && app.documents.some((document) => document.required && document.status !== 'uploaded')) {
    throw new LoanError('REQUIRED_DOCUMENTS_PENDING', 'Toutes les pièces requises doivent être déposées avant l’approbation.', 409)
  }

  app.status = decision
  app.decidedAt = Date.now()
  app.decisionNote = cleanNote || undefined
  app.withdrawalEnabled = false

  if (decision === 'approved') {
    if (app.product === 'starter') {
      app.frozenAmount = 0
      app.withdrawalEnabled = true
      app.workflowStep = 8
      track(app, 'Starter Loan de 100 USDC approuvé')
      notify(app, 'decision', 'Starter Loan approuvé', '100 USDC sont disponibles dans votre compte. Après leur versement, vous disposez de 7 jours pour rembourser.')
    } else {
      app.frozenAmount = app.amount
      app.workflowStep = 4
      track(app, 'Prêt approuvé — montant gelé')
      notify(app, 'decision', 'Prêt approuvé', `Votre prêt de ${formatUsdc(app.amount)} est approuvé. La garantie de ${formatUsdc(app.collateralRequired)} doit être vérifiée avant le versement.`)
    }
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
  session: UserSession | string,
  applicationId: string,
  label: string,
  required = true,
  applicationStep: 1 | 2 | 3 = 3,
): LoanApplication {
  const app = typeof session === 'string'
    ? findApplication(applicationId)
    : findApplicationForSession(session.id, applicationId)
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
    applicationStep,
    kind: 'additional',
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
  session: UserSession,
  applicationId: string,
  slotId: string,
  file: { name: string; size: number; mimeType: string; uploadedAt: number; storageKey: string },
  accountId?: string | null,
): LoanApplication {
  const app = findApplicationForSession(session.id, applicationId, accountId)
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
  session: UserSession,
  applicationId: string,
  units: number,
  accountId?: string | null,
): { application: LoanApplication; collateral: LoanCollateral } {
  const app = findApplicationForSession(session.id, applicationId, accountId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (app.status !== 'approved') {
    throw new LoanError('APPLICATION_NOT_APPROVED', "Seul un prêt approuvé peut recevoir une garantie.", 409)
  }
  if (app.workflowStep !== 7) {
    throw new LoanError('COLLATERAL_STEP_PENDING', 'Terminez les étapes de configuration et de vérification avant de déposer la garantie.', 409)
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
  app.workflowStep = 8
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

/** Client submits transfer evidence; collateral is not credited until an admin validates it. */
export function requestCollateralEvidence(
  sessionId: string,
  accountId: string,
  applicationId: string,
  input: { units: number; network: string; reference: string },
): LoanApplication {
  const app = findApplicationForSession(sessionId, applicationId, accountId)
  if (!app || app.accountId !== accountId) throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  if (app.status !== 'approved' || app.product !== 'growth' || app.workflowStep !== 7 || app.collateral) {
    throw new LoanError('COLLATERAL_NOT_AVAILABLE', 'La validation de garantie n’est pas disponible à cette étape.', 409)
  }
  if (app.collateralEvidence?.status === 'pending_review') throw new LoanError('COLLATERAL_REVIEW_PENDING', 'Une preuve de garantie attend déjà la vérification de l’administration.', 409)
  const asset = getAsset(app.collateralSymbol)
  if (!asset) throw new LoanError('ASSET_UNKNOWN', 'Actif de garantie inconnu.', 400)
  const units = Number(input.units)
  const network = String(input.network ?? '').trim().slice(0, 80)
  const reference = String(input.reference ?? '').trim().slice(0, 200)
  if (!Number.isFinite(units) || units <= 0 || round2(units * asset.priceUsdc) < app.collateralRequired - 0.01) {
    throw new LoanError('COLLATERAL_BELOW_REQUIREMENT', `La preuve doit couvrir au moins ${formatUsdc(app.collateralRequired)}.`, 400)
  }
  if (network.length < 2 || reference.length < 8) throw new LoanError('COLLATERAL_EVIDENCE_REQUIRED', 'Indiquez le réseau et la référence complète de transaction.', 400)
  app.collateralEvidence = { units, network, reference, requestedAt: Date.now(), status: 'pending_review', adminNote: null }
  track(app, `Preuve de garantie soumise — ${network} — ${reference}`)
  notify(app, 'collateral', 'Preuve de garantie reçue', 'L’administration vérifiera la transaction avant de débloquer le versement du prêt.')
  return app
}

export function resolveCollateralEvidence(applicationId: string, decision: 'confirmed' | 'rejected', adminNote?: string, verifiedValueUsdc?: number): LoanApplication {
  const app = findApplication(applicationId)
  if (!app?.collateralEvidence || app.collateralEvidence.status !== 'pending_review') throw new LoanError('COLLATERAL_REVIEW_NOT_PENDING', 'Aucune preuve de garantie en attente.', 409)
  const asset = getAsset(app.collateralSymbol)
  if (!asset) throw new LoanError('ASSET_UNKNOWN', 'Actif de garantie inconnu.', 400)
  app.collateralEvidence.adminNote = String(adminNote ?? '').trim().slice(0, 600) || null
  if (decision === 'confirmed') {
    const units = app.collateralEvidence.units
    const valueUsdc = round2(Number(verifiedValueUsdc))
    if (!Number.isFinite(valueUsdc) || valueUsdc <= 0) throw new LoanError('COLLATERAL_VALUE_REQUIRED', 'Saisissez la valeur USDC vérifiée de la transaction avant confirmation.', 400)
    if (valueUsdc < app.collateralRequired - 0.01) throw new LoanError('COLLATERAL_BELOW_REQUIREMENT', 'La valeur vérifiée ne couvre pas la garantie exigée.', 409)
    app.collateralEvidence.status = decision
    app.collateral = { symbol: asset.symbol, units, valueUsdc, unitPrice: round2(valueUsdc / units), depositedAt: Date.now() }
    app.workflowStep = 8
    app.withdrawalEnabled = true
    track(app, 'Garantie confirmée par l’administration')
    notify(app, 'collateral', 'Garantie vérifiée', 'Votre transfert a été validé. Vous pouvez maintenant demander le versement du prêt.')
  } else {
    app.collateralEvidence.status = decision
    track(app, 'Preuve de garantie refusée par l’administration')
    notify(app, 'collateral', 'Preuve de garantie à corriger', app.collateralEvidence.adminNote || 'La transaction n’a pas pu être confirmée. Vérifiez le réseau et la référence puis soumettez une nouvelle preuve.')
  }
  return app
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
  session: UserSession,
  applicationId: string,
  makeRequest: (session: UserSession, amount: number) => PaymentRequest,
  accountId?: string | null,
): { application: LoanApplication; request: PaymentRequest } {
  const app = findApplicationForSession(session.id, applicationId, accountId)
  if (!app) {
    throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (app.status !== 'approved') {
    throw new LoanError('APPLICATION_NOT_APPROVED', "Le prêt n'est pas approuvé.", 409)
  }
  if (app.product !== 'starter' && !app.collateral) {
    throw new LoanError(
      'COLLATERAL_REQUIRED',
      'Déposez la garantie avant de demander le retrait du montant du prêt.',
      409,
    )
  }
  if (app.workflowStep !== 8) {
    throw new LoanError('DISBURSEMENT_STEP_PENDING', 'Les vérifications préalables doivent être terminées avant le versement.', 409)
  }
  if (app.withdrawalRequestId) {
    throw new LoanError('WITHDRAWAL_ALREADY_REQUESTED', 'Le retrait est déjà demandé.', 409)
  }

  const request = makeRequest(session, app.amount)
  app.withdrawalRequestId = request.id
  app.withdrawalAddress = request.address
  app.frozenAmount = 0
  app.withdrawalEnabled = false
  track(app, `Retrait de ${app.amount} USDC demandé`)

  notify(
    app,
    'withdrawal',
    'Retrait demandé',
    `Votre demande de versement de ${formatUsdc(app.amount)} est enregistrée. Le service client l'envoie vers votre adresse de destination.`,
  )

  return { application: app, request }
}

/** Restitue le montant gelé quand l'administration refuse la demande de retrait. */
export function restoreFrozenAmount(applicationId: string): LoanApplication | undefined {
  const app = applications.get(applicationId)
  if (!app) return undefined
  app.withdrawalRequestId = null
  app.withdrawalAddress = null
  app.frozenAmount = app.product === 'starter' ? 0 : app.amount
  app.withdrawalEnabled = app.product === 'starter' || Boolean(app.collateral)
  track(app, 'Demande de retrait refusée — montant restitué')
  notify(
    app,
    'withdrawal',
    'Retrait refusé',
    'Votre demande de retrait a été refusée : le montant du prêt est de nouveau gelé sur votre compte.',
  )
  void persistApplication(app).catch((error: unknown) => {
    console.error('Impossible de sauvegarder le refus de décaissement du prêt.', error)
  })
  return app
}

/** Avance les contrôles opérationnels, un jalon à la fois et côté admin. */
export function completeWorkflowStep(
  session: UserSession | string,
  applicationId: string,
  completedStep: number,
  note?: string,
): LoanApplication {
  const app = typeof session === 'string'
    ? findApplication(applicationId)
    : findApplicationForSession(session.id, applicationId)
  if (!app) throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  if (app.status !== 'approved') throw new LoanError('APPLICATION_NOT_APPROVED', 'Seul un prêt approuvé peut avancer dans le parcours opérationnel.', 409)
  if (completedStep !== app.workflowStep || completedStep < 4 || completedStep > 6) {
    throw new LoanError('WORKFLOW_STEP_INVALID', 'Cette étape n’est pas la prochaine étape à valider.', 409)
  }
  if (app.documents.some((document) => document.required && document.status !== 'uploaded')) {
    throw new LoanError('REQUIRED_DOCUMENTS_PENDING', 'Des pièces requises restent à déposer.', 409)
  }

  const cleanNote = String(note ?? '').trim().slice(0, 600)
  if (!cleanNote) throw new LoanError('WORKFLOW_EVIDENCE_REQUIRED', 'Ajoutez une référence ou une note de vérification pour valider cette étape.', 400)
  app.workflowStep = completedStep + 1
  const labels = {
    4: 'Configuration du décaissement terminée',
    5: 'Transaction de test validée',
    6: 'Vérification blockchain et wallet terminée',
  } as const
  const action = labels[completedStep as keyof typeof labels]
  track(app, cleanNote ? `${action} — ${cleanNote}` : action)
  notify(app, 'decision', 'Étape du prêt validée', action)
  return app
}

/** Confirme le dernier jalon après l’approbation administrative du retrait. */
export function completeLoanDisbursement(
  applicationId: string,
  requestId: string,
  transactionReference: string,
): LoanApplication {
  const app = findApplication(applicationId)
  if (!app) throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  if (
    (app.workflowStep !== 8 && app.workflowStep !== 9) ||
    app.withdrawalRequestId !== requestId ||
    !app.withdrawalAddress
  ) {
    throw new LoanError('DISBURSEMENT_NOT_CONFIRMED', 'Une demande de retrait valide doit exister avant de clôturer le parcours.', 409)
  }
  if (app.workflowStep !== 9) {
    const cleanReference = String(transactionReference ?? '').trim().slice(0, 200)
    if (cleanReference.length < 8) throw new LoanError('DISBURSEMENT_REFERENCE_REQUIRED', 'Enregistrez la référence de transaction du versement avant de le confirmer.', 400)
    app.workflowStep = 9
    app.fundedAt = Date.now()
    app.disbursementReference = cleanReference
    const due = new Date(app.fundedAt)
    if (app.product === 'starter') due.setUTCDate(due.getUTCDate() + 7)
    else due.setUTCMonth(due.getUTCMonth() + app.months)
    app.dueAt = due.getTime()
    app.repaymentStatus = 'due'
    track(app, 'Versement final confirmé')
    notify(app, 'withdrawal', 'Versement effectué', app.product === 'starter'
      ? 'Votre Starter Loan a été versé. Le remboursement intégral est dû dans 7 jours.'
      : 'Votre prêt a été versé. Consultez votre compte pour le montant et la date d’échéance.')
  }
  return app
}

export function requestLoanRepayment(
  sessionId: string,
  accountId: string,
  applicationId: string,
  reference: string,
  note?: string,
): LoanApplication {
  const app = findApplicationForSession(sessionId, applicationId, accountId)
  if (!app || app.accountId !== accountId) throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  if (!app.fundedAt || !app.dueAt || app.repaymentStatus === 'not_funded') throw new LoanError('LOAN_NOT_FUNDED', 'Le remboursement sera disponible après le versement du prêt.', 409)
  if (app.repaymentStatus === 'repaid') throw new LoanError('LOAN_ALREADY_REPAID', 'Ce prêt est déjà remboursé.', 409)
  if (app.repaymentStatus === 'pending_review') throw new LoanError('REPAYMENT_PENDING', 'Votre remboursement est déjà en cours de vérification.', 409)
  const cleanReference = String(reference ?? '').trim().slice(0, 180)
  if (cleanReference.length < 4) throw new LoanError('REPAYMENT_REFERENCE_REQUIRED', 'Saisissez la référence de votre transfert.', 400)
  app.repaymentStatus = 'pending_review'
  app.repaymentReference = cleanReference
  app.repaymentNote = String(note ?? '').trim().slice(0, 500) || null
  app.repaymentRequestedAt = Date.now()
  app.repaymentReviewedAt = null
  app.repaymentAdminNote = null
  track(app, `Remboursement déclaré par le client — ${formatUsdc(app.totalDue)}`)
  notify(app, 'withdrawal', 'Remboursement reçu pour vérification', 'L’équipe vérifie votre transfert. Votre niveau de crédit progressera après confirmation.')
  return app
}

export function resolveLoanRepayment(applicationId: string, decision: 'confirmed' | 'rejected', adminNote?: string): LoanApplication {
  const app = findApplication(applicationId)
  if (!app) throw new LoanError('APPLICATION_UNKNOWN', 'Demande introuvable.', 404)
  if (app.repaymentStatus !== 'pending_review') throw new LoanError('REPAYMENT_NOT_PENDING', 'Aucun remboursement en attente de vérification.', 409)
  app.repaymentReviewedAt = Date.now()
  app.repaymentAdminNote = String(adminNote ?? '').trim().slice(0, 600) || null
  if (decision === 'confirmed') {
    app.repaymentStatus = 'repaid'
    app.remainingDueCents = 0
    app.dueAt = null
    track(app, 'Remboursement confirmé par l’administration')
    notify(app, 'withdrawal', 'Remboursement confirmé', 'Votre remboursement est confirmé. Votre nouveau plafond de crédit est maintenant disponible sous réserve d’une nouvelle approbation.')
  } else {
    app.repaymentStatus = 'rejected'
    track(app, 'Remboursement non confirmé par l’administration')
    notify(app, 'withdrawal', 'Remboursement à vérifier', app.repaymentAdminNote || 'Nous n’avons pas pu confirmer le transfert. Contactez le support avant de soumettre une nouvelle référence.')
  }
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
export function holdingOf(session: UserSession, symbol: string): Holding | undefined {
  return session.wallet.find((h) => h.symbol === symbol)
}

export type { LoanQuote }
