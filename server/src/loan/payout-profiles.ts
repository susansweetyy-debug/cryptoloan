import { supabase } from '../supabase.js'
import type { PayoutSettings } from '../sessions.js'

type Row = { payout_address: string; password_hash: string; updated_at: string }

export async function loadPayoutProfile(accountId: string): Promise<PayoutSettings> {
  const { data, error } = await supabase
    .from('loan_payout_profiles')
    .select('payout_address,password_hash,updated_at')
    .eq('account_id', accountId)
    .maybeSingle<Row>()
  if (error) throw new Error('Impossible de charger les paramètres de versement.')
  return data
    ? { address: data.payout_address, passwordHash: data.password_hash, updatedAt: new Date(data.updated_at).getTime() }
    : { address: '', passwordHash: '', updatedAt: 0 }
}

export async function savePayoutProfile(accountId: string, payout: PayoutSettings): Promise<void> {
  const { error } = await supabase.from('loan_payout_profiles').upsert({
    account_id: accountId,
    payout_address: payout.address,
    password_hash: payout.passwordHash,
    updated_at: new Date(payout.updatedAt).toISOString(),
  }, { onConflict: 'account_id' })
  if (error) throw new Error('Impossible d’enregistrer durablement les paramètres de versement.')
}

export function clientPayoutView(payout: PayoutSettings) {
  return { address: payout.address, configured: Boolean(payout.address && payout.passwordHash), updatedAt: payout.updatedAt }
}
