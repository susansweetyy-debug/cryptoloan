import { supabase } from './supabase.js'

export type WalletRequest = {
  id: string; account_id: string; kind: 'deposit' | 'withdrawal'; amount_cents: number; method_id: string
  reference: string; destination: string | null; status: 'pending' | 'approved' | 'rejected'
  admin_note: string | null; created_at: string; resolved_at: string | null
}

const dollars = (cents: number) => Number(cents) / 100

export async function getWallet(accountId: string) {
  const [wallet, debts, requests, transactions] = await Promise.all([
    supabase.from('loan_wallets').select('balance_cents').eq('account_id', accountId).maybeSingle(),
    supabase.from('loan_debts').select('remaining_due_cents').eq('account_id', accountId).gt('remaining_due_cents', 0),
    supabase.from('loan_wallet_requests').select('*').eq('account_id', accountId).order('created_at', { ascending: false }).limit(50),
    supabase.from('loan_wallet_transactions').select('*').eq('account_id', accountId).order('created_at', { ascending: false }).limit(100),
  ])
  const error = wallet.error ?? debts.error ?? requests.error ?? transactions.error
  if (error) throw new Error('Impossible de charger le solde et l’historique du compte.')
  const balanceCents = Number(wallet.data?.balance_cents ?? 0)
  const dueCents = (debts.data ?? []).reduce((sum, row) => sum + Number(row.remaining_due_cents), 0)
  const reservedCents = (requests.data ?? []).filter((row) => row.kind === 'withdrawal' && row.status === 'pending').reduce((sum, row) => sum + Number(row.amount_cents), 0)
  return {
    balance: dollars(balanceCents),
    availableBalance: dollars(balanceCents - reservedCents),
    reservedWithdrawals: dollars(reservedCents),
    amountDue: dollars(dueCents),
    requests: (requests.data ?? []).map((row) => ({ ...row, amount: dollars(Number(row.amount_cents)) })),
    transactions: (transactions.data ?? []).map((row) => ({ ...row, amount: dollars(Number(row.amount_cents)), dueApplied: dollars(Number(row.due_applied_cents)), balanceAfter: dollars(Number(row.balance_after_cents)) })),
  }
}

export async function submitWalletRequest(input: { accountId: string; kind: 'deposit' | 'withdrawal'; amount: number; methodId: string; reference: string; destination?: string | null }) {
  const amountCents = Math.round(input.amount * 100)
  if (!Number.isFinite(input.amount) || input.amount <= 0 || amountCents <= 0 || amountCents > 100_000_000_000) throw new Error('Montant invalide.')
  const { data, error } = await supabase.rpc('submit_loan_wallet_request', {
    p_account_id: input.accountId,
    p_kind: input.kind,
    p_amount_cents: amountCents,
    p_method_id: input.methodId,
    p_reference: input.reference,
    p_destination: input.destination ?? null,
  })
  if (error) throw new Error(error.message.includes('INSUFFICIENT_BALANCE') ? 'Solde disponible insuffisant.' : error.message.includes('METHOD_UNAVAILABLE') ? 'Ce moyen de paiement est désactivé.' : 'Impossible de créer cette demande de compte.')
  return data as WalletRequest
}

export async function resolveWalletRequest(id: string, decision: 'approved' | 'rejected', note = '') {
  const { data, error } = await supabase.rpc('resolve_loan_wallet_request', { p_request_id: id, p_decision: decision, p_note: note })
  if (error) throw new Error(error.message.includes('INSUFFICIENT_BALANCE') ? 'Le solde disponible a changé ; cette demande ne peut plus être approuvée.' : 'Impossible de traiter cette demande. Elle a peut-être déjà été traitée.')
  return data as { request: WalletRequest; balanceCents: number; dueAppliedCents: number }
}

export async function creditLoanToWallet(applicationId: string) {
  const { data, error } = await supabase.rpc('credit_loan_to_wallet', { p_application_id: applicationId })
  if (error) throw new Error(error.message.includes('WORKFLOW_NOT_READY') ? 'Terminez les étapes de vérification avant de créditer le prêt.' : 'Impossible de créditer le prêt au solde du compte.')
  return data as { balanceCents: number; fundedAt: number; dueAt: number; remainingDueCents: number }
}

export async function confirmExternalLoanRepayment(applicationId: string) {
  const { error } = await supabase.rpc('confirm_external_loan_repayment', { p_application_id: applicationId })
  if (error) throw new Error('Impossible de mettre à jour la dette du compte.')
}

export async function recordExternalLoanRepayment(app: { id: string; accountId: string | null; repaymentReference: string | null; totalDue: number }) {
  if (!app.accountId) throw new Error('Le prêt n’est pas lié à un compte utilisateur.')
  const { data: debt, error: debtError } = await supabase.from('loan_debts').select('remaining_due_cents').eq('application_id', app.id).maybeSingle()
  if (debtError || !debt) throw new Error('Dette du prêt introuvable dans le registre du compte.')
  const { error } = await supabase.rpc('record_external_loan_repayment', {
    p_application_id: app.id,
    p_account_id: app.accountId,
    p_amount_cents: Number(debt.remaining_due_cents),
    p_reference: app.repaymentReference ?? app.id,
  })
  if (error) throw new Error('Impossible d’enregistrer ce remboursement dans le registre du compte.')
}

export async function listWalletRequests(kind?: 'deposit' | 'withdrawal') {
  let query = supabase.from('loan_wallet_requests').select('*').order('created_at', { ascending: false }).limit(500)
  if (kind) query = query.eq('kind', kind)
  const { data, error } = await query
  if (error) throw new Error('Impossible de charger les demandes du portefeuille.')
  return (data ?? []).map((row) => ({ ...row, amount: dollars(Number(row.amount_cents)) }))
}

export async function listWalletTransactions() {
  const { data, error } = await supabase.from('loan_wallet_transactions').select('*').order('created_at', { ascending: false }).limit(1000)
  if (error) throw new Error('Impossible de charger les transactions du portefeuille.')
  return (data ?? []).map((row) => ({ ...row, amount: dollars(Number(row.amount_cents)), dueApplied: dollars(Number(row.due_applied_cents)), balanceAfter: dollars(Number(row.balance_after_cents)) }))
}
