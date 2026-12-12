import { useState } from 'react'
import { submitLoanRepayment, type LoanAccountSummary } from '../../lib/loan-api'
import { formatUsdc } from '../../lib/format'
import { getLocaleTag } from '../../i18n/current'
import { useT } from '../../i18n'

export function LoanAccount({ account, onChanged }: { account: LoanAccountSummary | null; onChanged: () => void }) {
  const t = useT()
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const loan = account?.activeLoan
  const submit = async () => {
    if (!loan) return
    setBusy(true); setError(''); setSent(false)
    try {
      await submitLoanRepayment(loan.id, reference, note)
      setSent(true); setReference(''); setNote(''); onChanged()
    } catch (e) { setError(e instanceof Error ? e.message : t('account.wallet.repaymentError')) }
    finally { setBusy(false) }
  }
  const date = loan?.dueAt ? new Date(loan.dueAt).toLocaleDateString(getLocaleTag(), { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
  const repaymentLabel = loan ? t(`account.wallet.repayment.${loan.repaymentStatus}`) : ''

  return <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.wallet.eyebrow')}</p><h2 className="mt-2 text-[22px] font-semibold text-primary">{t('account.wallet.title')}</h2></div>
      <span className="rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold text-brand-light">{t('account.wallet.level', { level: account?.creditLevel ?? 1 })}</span>
    </div>
    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      <Metric label={t('account.wallet.available')} value={formatUsdc(account?.availableBalance ?? 0)} />
      <Metric label={t('account.wallet.pendingPayout')} value={formatUsdc(account?.pendingPayout ?? 0)} />
      <Metric label={t('account.wallet.creditLimit')} value={formatUsdc(account?.creditLimit ?? 100)} />
    </div>
    {loan ? <div className="mt-5 rounded-[14px] border border-white/8 bg-ink-900 p-4">
      <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-primary">{t('account.wallet.activeLoan')}</h3><span className="text-[12px] font-semibold text-brand-light">{repaymentLabel}</span></div>
      <dl className="mt-3 grid gap-3 text-[13px] sm:grid-cols-3"><Metric label={t('account.wallet.amountDue')} value={loan.fundedAt ? formatUsdc(loan.amountDue) : '—'} /><Metric label={t('account.wallet.dueDate')} value={date} /><Metric label={t('account.wallet.originalAmount')} value={formatUsdc(loan.amount)} /></dl>
      {loan.repaymentStatus === 'due' || loan.repaymentStatus === 'overdue' || loan.repaymentStatus === 'rejected' ? <div className="mt-4 border-t border-white/8 pt-4">
        <p className="text-[12px] leading-5 text-secondary">{t('account.wallet.manualInfo')} <a className="font-semibold text-brand-light underline" href="mailto:support@cryptoloan.it.com">support@cryptoloan.it.com</a></p>
        <label className="mt-3 block text-[12px] text-secondary">{t('account.wallet.reference')}<input value={reference} onChange={e => setReference(e.target.value)} className="mt-1.5 h-10 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-primary" placeholder={t('account.wallet.referenceHint')} /></label>
        <label className="mt-3 block text-[12px] text-secondary">{t('account.wallet.note')}<input value={note} onChange={e => setNote(e.target.value)} className="mt-1.5 h-10 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-primary" /></label>
        {error && <p className="mt-2 text-[12px] text-negative">{error}</p>}{sent && <p className="mt-2 text-[12px] text-positive">{t('account.wallet.repaymentSent')}</p>}
        <button type="button" onClick={() => void submit()} disabled={busy || reference.trim().length < 4} className="mt-3 h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-primary disabled:opacity-50">{busy ? t('account.wallet.sending') : t('account.wallet.repay')}</button>
      </div> : loan.repaymentStatus === 'pending_review' ? <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-amber-300">{t('account.wallet.awaitingReview', { reference: loan.repaymentReference ?? '' })}</p> : loan.repaymentStatus === 'repaid' ? <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-positive">{t('account.wallet.repaid')}</p> : null}
      {loan.repaymentAdminNote && <p className="mt-3 text-[12px] text-secondary">{loan.repaymentAdminNote}</p>}
    </div> : <p className="mt-5 rounded-[12px] border border-white/8 bg-ink-900 p-4 text-[13px] text-secondary">{t('account.wallet.noActiveLoan', { count: account?.repaidLoans ?? 0 })}</p>}
  </section>
}

function Metric({ label, value }: { label: string; value: string }) { return <div><dt className="text-[11px] text-muted">{label}</dt><dd className="mt-1 text-[14px] font-semibold text-primary">{value}</dd></div> }
