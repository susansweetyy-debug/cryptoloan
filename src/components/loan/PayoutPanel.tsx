import { useEffect, useState } from 'react'
import { fetchLoanSession, saveLoanPayout, type LoanPayout } from '../../lib/loan-api'
import { useT } from '../../i18n'

export function PayoutPanel() {
  const t = useT()
  const [payout, setPayout] = useState<LoanPayout | null>(null)
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { fetchLoanSession().then((session) => setPayout(session.payout)).catch(() => setError(t('loan.payout.loadError'))) }, [t])
  const save = async () => {
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await saveLoanPayout(address, password)
      setPayout(result); setPassword(''); setMessage(t('loan.payout.saved'))
    } catch (cause) { setError(cause instanceof Error ? cause.message : t('loan.payout.saveError')) }
    finally { setBusy(false) }
  }
  const inputClass = 'mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none'

  return <section className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
    <h2 className="text-[18px] font-semibold text-primary">{t('loan.payout.title')}</h2>
    <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('loan.payout.intro')}</p>
    <label className="mt-4 block text-[12px] text-secondary" htmlFor="loan-payout-address">{t('loan.payout.address')}</label>
    <input id="loan-payout-address" className={inputClass} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={payout?.address || t('loan.payout.addressPlaceholder')} autoComplete="off" />
    <label className="mt-3 block text-[12px] text-secondary" htmlFor="loan-payout-password">{t('loan.payout.password')}</label>
    <input id="loan-payout-password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('loan.payout.passwordPlaceholder')} autoComplete="new-password" />
    <button type="button" onClick={() => void save()} disabled={busy} className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">{busy ? t('loan.payout.saving') : payout?.configured ? t('loan.payout.update') : t('loan.payout.save')}</button>
    {error && <p className="mt-3 text-[13px] text-negative">{error}</p>}{message && <p className="mt-3 text-[13px] text-positive">{message}</p>}
  </section>
}
