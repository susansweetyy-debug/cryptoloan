/**
 * Client du module de prêt.
 *
 * Comme pour le jeu, toute la logique est côté serveur : le front remplit
 * le formulaire, dépose les pièces, dépose la garantie et demande le
 * retrait. Les montants affichés (mensualité, APR, garantie exigée) sont
 * ceux renvoyés par le serveur.
 */
import { apiFetch } from './api'

export type LoanStatus = 'submitted' | 'needs_documents' | 'approved' | 'rejected'

export type LoanDocument = {
  id: string
  label: string
  required: boolean
  status: 'pending' | 'uploaded'
  file: { name: string; size: number; mimeType: string; uploadedAt: number } | null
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
  valueUsdc: number
  unitPrice: number
  depositedAt: number
}

export type LoanApplication = {
  id: string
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
  documents: LoanDocument[]
  notifications: LoanNotification[]
  /** Montant crédité sur la ligne « Prêt » : visible, mais gelé. */
  frozenAmount: number
  collateral: LoanCollateral | null
  withdrawalEnabled: boolean
  withdrawalRequestId: string | null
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
}> {
  return apiFetch('/api/loan/applications', { credentials: 'include' })
}

/** Envoie la demande : le client remplit puis confirme en une seule fois. */
export async function submitLoanApplication(input: {
  amount: number
  months: number
  collateralSymbol: string
  purpose?: string
}): Promise<LoanPayload> {
  return apiFetch('/api/loan/applications', {
    method: 'POST',
    credentials: 'include',
    body: input,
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
  client: { balance: number; wallet: { symbol: string; valueUsdc: number }[] } | null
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
): Promise<{ application: LoanApplication }> {
  return apiFetch(`/api/admin/loan/applications/${applicationId}/documents`, {
    method: 'POST',
    headers: { 'x-admin-key': adminKey },
    body: { sessionId, label },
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
