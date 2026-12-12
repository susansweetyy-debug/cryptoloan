import { supabase } from '../supabase.js'
import type { PayoutSettings } from '../sessions.js'

type Row = { method_id?: string; payout_address: string; password_hash: string; updated_at: string }

export async function loadPayoutProfile(accountId: string): Promise<PayoutSettings> {
  let { data, error } = await supabase
    .from('loan_payout_profiles')
    .select('method_id,payout_address,password_hash,updated_at')
    .eq('account_id', accountId)
    .maybeSingle<Row>()
  if (error && ['42703', 'PGRST204'].includes(error.code ?? '')) {
    const legacy = await supabase.from('loan_payout_profiles').select('payout_address,password_hash,updated_at').eq('account_id', accountId).maybeSingle<Row>()
    data = legacy.data
    error = legacy.error
  }
  if (error) throw new Error('Impossible de charger les paramètres de versement.')
  return data
    ? { methodId: data.method_id ?? 'crypto-wallet', address: data.payout_address, passwordHash: data.password_hash, updatedAt: new Date(data.updated_at).getTime() }
    : { methodId: 'crypto-wallet', address: '', passwordHash: '', updatedAt: 0 }
}

export async function savePayoutProfile(accountId: string, payout: PayoutSettings): Promise<void> {
  let { error } = await supabase.from('loan_payout_profiles').upsert({
    account_id: accountId,
    method_id: payout.methodId,
    payout_address: payout.address,
    password_hash: payout.passwordHash,
    updated_at: new Date(payout.updatedAt).toISOString(),
  }, { onConflict: 'account_id' })
  if (error && ['42703', 'PGRST204'].includes(error.code ?? '') && payout.methodId === 'crypto-wallet') {
    const legacy = await supabase.from('loan_payout_profiles').upsert({ account_id: accountId, payout_address: payout.address, password_hash: payout.passwordHash, updated_at: new Date(payout.updatedAt).toISOString() }, { onConflict: 'account_id' })
    error = legacy.error
  }
  if (error) throw new Error('Impossible d’enregistrer durablement les paramètres de versement.')
}

export function clientPayoutView(payout: PayoutSettings) {
  return { methodId: payout.methodId, address: payout.address, configured: Boolean(payout.address && payout.passwordHash), updatedAt: payout.updatedAt }
}
