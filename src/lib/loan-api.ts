/**
 * Client du module de prêt.
 *
 * Toute la logique est côté serveur : le front remplit
 * le formulaire, dépose les pièces, dépose la garantie et demande le
 * retrait. Les montants affichés (mensualité, APR, garantie exigée) sont
 * ceux renvoyés par le serveur.
 */
import { apiFetch } from './api'

export type LoanPayout = { methodId: string; address: string; configured: boolean; updatedAt: number }
export type LoanSessionState = { payout: LoanPayout }
export async function fetchLoanSession(): Promise<LoanSessionState> {
  const { session } = await apiFetch<{ session: LoanSessionState }>('/api/loan/session', { credentials: 'include' })
  return session
}
export async function saveLoanPayout(methodId: string, address: string, password: string): Promise<LoanPayout> {
  const { payout } = await apiFetch<{ payout: LoanPayout }>('/api/loan/payout', {
    credentials: 'include', method: 'PUT', body: { methodId, address, password },
  })
  return payout
}

export type LoanStatus = 'submitted' | 'needs_documents' | 'approved' | 'rejected'
export type LoanProduct = 'starter' | 'growth'
export type LoanRepaymentStatus = 'not_funded' | 'due' | 'pending_review' | 'rejected' | 'repaid' | 'overdue'
export type LoanCreditProfile = {
  level: 1 | 2 | 3 | 4
  product: LoanProduct
  minAmount: number
  maxAmount: number
  repaidLoans: number
  canApply: boolean
  activeApplicationId: string | null
}
export type LoanAccountSummary = {
  availableBalance: number
  balance: number
  pendingPayout: number
  amountDue: number
  creditLevel: number
  creditLimit: number
  repaidLoans: number
  canApply: boolean
  activeLoan: LoanApplication | null
  walletRequests: LoanWalletRequest[]
  walletTransactions: LoanWalletTransaction[]
}
export type LoanWalletRequest = { id: string; kind: 'deposit' | 'withdrawal'; amount: number; method_id: string; reference: string; destination: string | null; status: 'pending' | 'approved' | 'rejected'; admin_note: string | null; created_at: string; resolved_at: string | null }
export type LoanWalletTransaction = { id: string; kind: 'deposit' | 'withdrawal' | 'loan_disbursement' | 'external_loan_repayment'; amount: number; dueApplied: number; balanceAfter: number; reference: string | null; created_at: string }
export async function fetchLoanCreditProfile(): Promise<LoanCreditProfile> {
  const { profile } = await apiFetch<{ profile: LoanCreditProfile }>('/api/loan/profile', { credentials: 'include' })
  return profile
}
export type LoanApplicationStep = 1 | 2 | 3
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

export type LoanDocument = {
  id: string
  label: string
  applicationStep: LoanApplicationStep
  kind: 'identity' | 'proof_of_address' | 'additional'
  required: boolean
  status: 'pending' | 'uploaded'
  file: { name: string; size: number; mimeType: string; uploadedAt: number } | null
}

export const LOAN_WORKFLOW_KEYS = [
  'loan.workflow.step.application',
  'loan.workflow.step.review',
  'loan.workflow.step.approval',
  'loan.workflow.step.setup',
  'loan.workflow.step.test',
  'loan.workflow.step.wallet',
  'loan.workflow.step.collateral',
  'loan.workflow.step.disbursement',
] as const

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
  product: LoanProduct
  creditLevelAtApplication: number
  applicant: LoanApplicant
  amount: number
  months: number
  collateralSymbol: string
  purpose: string
  apr: number
  ltvMax: number
  liquidationLtv: number
  monthly: number
  totalDue: number
  /** Valeur de garantie exigée, en USDC. */
  collateralRequired: number
  /** Quantité de garantie exigée, dans l'unité du collatéral. */
  collateralUnitsRequired: number
  status: LoanStatus
  /** Étape opérationnelle courante; 9 signifie que le décaissement est terminé. */
  workflowStep: number
  documents: LoanDocument[]
  notifications: LoanNotification[]
  /** Montant crédité sur la ligne « Prêt » : visible, mais gelé. */
  frozenAmount: number
  collateral: LoanCollateral | null
  collateralEvidence: LoanCollateralEvidence | null
  withdrawalEnabled: boolean
  withdrawalRequestId: string | null
  withdrawalAddress: string | null
  disbursementReference: string | null
  fundedAt: number | null
  dueAt: number | null
  amountDue: number
  repaymentStatus: LoanRepaymentStatus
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
  /** Présents sur la ligne « Prêt » uniquement. */
  canWithdraw?: boolean
  canDepositCollateral?: boolean
}

export type LoanPayload = {
  application: LoanApplication
  loan: LoanApplication | null
}

/** Toutes les demandes du client + la ligne « Prêt » du compte. */
export async function fetchLoanApplications(): Promise<{
  applications: LoanApplication[]
  loan: LoanApplication | null
  unread: number
  account: LoanAccountSummary | null
}> {
  return apiFetch('/api/loan/applications', { credentials: 'include' })
}

export async function submitLoanRepayment(
  applicationId: string,
  reference: string,
  note = '',
): Promise<{ application: LoanApplication; account: LoanAccountSummary }> {
  return apiFetch(`/api/loan/applications/${applicationId}/repayment`, {
    method: 'POST', credentials: 'include', body: { reference, note },
  })
}

export async function submitWalletDeposit(input: { amount: number; methodId: string; reference: string }): Promise<{ request: LoanWalletRequest }> {
  return apiFetch('/api/loan/wallet/deposits', { method: 'POST', credentials: 'include', body: input })
}

export async function submitWalletWithdrawal(input: { amount: number; password: string; reference: string }): Promise<{ request: LoanWalletRequest }> {
  return apiFetch('/api/loan/wallet/withdrawals', { method: 'POST', credentials: 'include', body: input })
}

export async function submitLoanCollateralEvidence(
  applicationId: string,
  input: { units: number; network: string; reference: string },
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/loan/applications/${applicationId}/collateral`, {
    method: 'POST', credentials: 'include', body: input,
  })
}

/** Envoie la demande : le client remplit puis confirme en une seule fois. */
export async function submitLoanApplication(input: {
  amount: number
  months: number
  collateralSymbol: string
  purpose?: string
  applicant: LoanApplicant
  identityDocument: File
  proofOfAddress: File
}): Promise<LoanPayload> {
  const form = new FormData()
  form.append('amount', String(input.amount))
  form.append('months', String(input.months))
  form.append('collateralSymbol', input.collateralSymbol)
  form.append('purpose', input.purpose ?? '')
  form.append('applicant', JSON.stringify(input.applicant))
  form.append('identityDocument', input.identityDocument)
  form.append('proofOfAddress', input.proofOfAddress)
  return apiFetch('/api/loan/applications', {
    method: 'POST',
    credentials: 'include',
    form,
  })
}

/** Dépose une pièce dans l'emplacement demandé par l'administration. */
export async function uploadLoanDocument(
  applicationId: string,
  slotId: string,
  file: File,
): Promise<LoanPayload> {
  const form = new FormData()
  form.append('slotId', slotId)
  form.append('document', file)
  return apiFetch(`/api/loan/applications/${applicationId}/documents`, {
    method: 'POST',
    credentials: 'include',
    form,
  })
}

/** Dépose la garantie : c'est ce qui ouvre le retrait du montant du prêt. */
export async function depositLoanCollateral(
  applicationId: string,
  units: number,
): Promise<LoanPayload & { collateral: LoanCollateral | null }> {
  return apiFetch(`/api/loan/applications/${applicationId}/collateral`, {
    method: 'POST',
    credentials: 'include',
    body: { units },
  })
}

/** Demande le retrait du montant du prêt (garantie constituée). */
export async function requestLoanWithdrawal(
  applicationId: string,
  password: string,
): Promise<LoanPayload & { request: { id: string; status: string } }> {
  return apiFetch(`/api/loan/applications/${applicationId}/withdrawal`, {
    method: 'POST',
    credentials: 'include',
    body: { password },
  })
}

/* ── Administration ────────────────────────────────────────────────── */

export type AdminLoanApplication = LoanApplication & {
  sessionId: string
  accountId: string | null
  client: { wallet: { symbol: string; valueUsdc: number }[] } | null
}

export async function fetchAdminLoans(adminKey: string): Promise<{
  applications: AdminLoanApplication[]
}> {
  return apiFetch('/api/admin/loan/applications', {
    headers: { 'x-admin-key': adminKey },
  })
}

/** Décision de l'administration : approbation, refus, ou pièces complémentaires. */
export async function decideAdminLoan(
  adminKey: string,
  applicationId: string,
  sessionId: string,
  decision: 'approved' | 'rejected' | 'needs_documents',
  note?: string,
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/decision`, {
    method: 'POST',
    headers: { 'x-admin-key': adminKey },
    body: { sessionId, decision, note },
  })
}

/** Demande une pièce supplémentaire au client. */
export async function requestAdminLoanDocument(
  adminKey: string,
  applicationId: string,
  sessionId: string,
  label: string,
  applicationStep: LoanApplicationStep,
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/documents`, {
    method: 'POST',
    headers: { 'x-admin-key': adminKey },
    body: { sessionId, label, applicationStep },
  })
}

export async function completeAdminLoanStep(
  adminKey: string,
  applicationId: string,
  sessionId: string,
  completedStep: number,
  note?: string,
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/workflow`, {
    method: 'POST',
    headers: { 'x-admin-key': adminKey },
    body: { sessionId, completedStep, note },
  })
}

export async function completeAdminLoanDisbursement(
  adminKey: string,
  applicationId: string,
  sessionId: string,
  requestId: string,
  transactionReference: string,
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/disbursement`, {
    method: 'POST',
    headers: { 'x-admin-key': adminKey },
    body: { sessionId, requestId, transactionReference },
  })
}

export async function creditAdminLoanToBalance(adminKey: string, applicationId: string): Promise<{ application: LoanApplication; balance: number }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/credit`, { method: 'POST', headers: { 'x-admin-key': adminKey }, body: {} })
}

export async function rejectAdminLoanWithdrawal(adminKey: string, applicationId: string, note = ''): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/withdrawal/reject`, {
    method: 'POST', headers: { 'x-admin-key': adminKey }, body: { note },
  })
}

export async function resolveAdminLoanRepayment(
  adminKey: string,
  applicationId: string,
  decision: 'confirmed' | 'rejected',
  note = '',
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/repayment`, {
    method: 'POST', headers: { 'x-admin-key': adminKey }, body: { decision, note },
  })
}

export async function resolveAdminLoanCollateral(
  adminKey: string,
  applicationId: string,
  decision: 'confirmed' | 'rejected',
  note = '',
  verifiedValueUsdc?: number,
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/collateral`, {
    method: 'POST', headers: { 'x-admin-key': adminKey }, body: { decision, note, verifiedValueUsdc },
  })
}

/**
 * Télécharge une pièce pour l'administration. Le navigateur ne peut pas
 * envoyer l'en-tête de clé sur un lien : on passe par `fetch` puis un
 * objet blob.
 */
export async function downloadAdminDocument(
  adminKey: string,
  documentId: string,
): Promise<{ blob: Blob; filename: string }> {
  const response = await fetch(`/api/admin/loan/documents/${documentId}`, {
    headers: { 'x-admin-key': adminKey },
  })
  if (!response.ok) {
    throw new Error('Document introuvable.')
  }
  const disposition = response.headers.get('content-disposition') ?? ''
  const match = /filename="([^"]+)"/.exec(disposition)
  return {
    blob: await response.blob(),
    filename: match ? match[1] : 'document',
  }
}
