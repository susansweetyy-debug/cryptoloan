import { useEffect, useState } from 'react'
import { submitWalletDeposit, submitWalletWithdrawal, type LoanAccountSummary } from '../../lib/loan-api'
import { formatUsdc } from '../../lib/format'
import { getLocaleTag } from '../../i18n/current'
import { useT } from '../../i18n'
import { fetchPublicPlatformSettings, type PaymentMethod } from '../../lib/platform-settings'

export function LoanAccount({ account, onChanged }: { account: LoanAccountSummary | null; onChanged: () => void }) {
  const t = useT()
  const [depositMethods, setDepositMethods] = useState<PaymentMethod[]>([])
  const [depositMethodId, setDepositMethodId] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [depositReference, setDepositReference] = useState('')
  const [withdrawalAmount, setWithdrawalAmount] = useState('')
  const [withdrawalReference, setWithdrawalReference] = useState('')
  const [withdrawalPassword, setWithdrawalPassword] = useState('')
  const [walletBusy, setWalletBusy] = useState(false)
  const [walletError, setWalletError] = useState('')
  const [walletNotice, setWalletNotice] = useState('')
  useEffect(() => { fetchPublicPlatformSettings().then(config => { setDepositMethods(config.depositMethods); setDepositMethodId(config.depositMethods[0]?.id ?? '') }).catch(() => setDepositMethods([])) }, [])
  const loan = account?.activeLoan
  const date = loan?.dueAt ? new Date(loan.dueAt).toLocaleDateString(getLocaleTag(), { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
  const repaymentLabel = loan ? t(`account.wallet.repayment.${loan.repaymentStatus}`) : ''
  const repaymentAccount = account?.walletRequests?.some(request => request.kind === 'deposit' && request.status === 'pending') ?? false
  const deposit = async () => {
    setWalletBusy(true); setWalletError(''); setWalletNotice('')
    try { await submitWalletDeposit({ amount: Number(depositAmount), methodId: depositMethodId, reference: depositReference }); setDepositAmount(''); setDepositReference(''); setWalletNotice(t('account.wallet.depositSent')); onChanged() }
    catch (e) { setWalletError(e instanceof Error ? e.message : t('account.wallet.walletError')) }
    finally { setWalletBusy(false) }
  }
  const withdraw = async () => {
    setWalletBusy(true); setWalletError(''); setWalletNotice('')
    try { await submitWalletWithdrawal({ amount: Number(withdrawalAmount), password: withdrawalPassword, reference: withdrawalReference }); setWithdrawalAmount(''); setWithdrawalReference(''); setWithdrawalPassword(''); setWalletNotice(t('account.wallet.withdrawalSent')); onChanged() }
    catch (e) { setWalletError(e instanceof Error ? e.message : t('account.wallet.walletError')) }
    finally { setWalletBusy(false) }
  }

  return <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.wallet.eyebrow')}</p><h2 className="mt-2 text-[22px] font-semibold text-primary">{t('account.wallet.title')}</h2></div>
      <span className="rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold text-brand-light">{t('account.wallet.level', { level: account?.creditLevel ?? 1 })}</span>
    </div>
    <div className="mt-5 grid gap-3 sm:grid-cols-4">
      <Metric label={t('account.wallet.balance')} value={formatUsdc(account?.balance ?? 0)} />
      <Metric label={t('account.wallet.available')} value={formatUsdc(account?.availableBalance ?? 0)} />
      <Metric label={t('account.wallet.amountDue')} value={formatUsdc(account?.amountDue ?? 0)} />
      <Metric label={t('account.wallet.creditLimit')} value={formatUsdc(account?.creditLimit ?? 100)} />
    </div>
    <div className="mt-5 grid gap-4 lg:grid-cols-2">
      <div className="rounded-[14px] border border-white/8 bg-ink-900 p-4"><h3 className="font-semibold text-primary">{t('account.wallet.deposit')}</h3><p className="mt-1 text-xs leading-5 text-secondary">{t('account.wallet.depositRule')}</p>{depositMethods.length ? <><label className="mt-3 block text-xs text-secondary">{t('account.wallet.depositMethod')}<select value={depositMethodId} onChange={e => setDepositMethodId(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-[#141d2e] px-3 text-primary">{depositMethods.map(method => <option key={method.id} value={method.id}>{method.name} · {method.type}</option>)}</select></label><p className="mt-2 whitespace-pre-wrap break-all text-xs text-secondary">{depositMethods.find(method => method.id === depositMethodId)?.details}</p><input type="number" min="0.01" step="0.01" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder={t('account.wallet.amount')} className="mt-3 h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-primary"/><input value={depositReference} onChange={e => setDepositReference(e.target.value)} placeholder={t('account.wallet.depositReference')} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-primary"/><button onClick={() => void deposit()} disabled={walletBusy || !depositMethodId || Number(depositAmount) <= 0 || depositReference.trim().length < 4} className="mt-3 h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-primary disabled:opacity-50">{t('account.wallet.requestDeposit')}</button></> : <p className="mt-3 text-xs text-muted">{t('account.wallet.noDepositMethods')}</p>}</div>
      <div className="rounded-[14px] border border-white/8 bg-ink-900 p-4"><h3 className="font-semibold text-primary">{t('account.wallet.withdraw')}</h3><p className="mt-1 text-xs leading-5 text-secondary">{t('account.wallet.withdrawRule')} <a href="/reglages" className="font-semibold text-brand-light underline">{t('nav.settings')}</a></p><input type="number" min="0.01" step="0.01" value={withdrawalAmount} onChange={e => setWithdrawalAmount(e.target.value)} placeholder={t('account.wallet.amount')} className="mt-3 h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-primary"/><input value={withdrawalReference} onChange={e => setWithdrawalReference(e.target.value)} placeholder={t('account.wallet.withdrawalReference')} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-primary"/><input type="password" autoComplete="current-password" value={withdrawalPassword} onChange={e => setWithdrawalPassword(e.target.value)} placeholder={t('account.wallet.payoutPassword')} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-primary"/><button onClick={() => void withdraw()} disabled={walletBusy || Number(withdrawalAmount) <= 0 || withdrawalReference.trim().length < 4 || !withdrawalPassword} className="mt-3 h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-primary disabled:opacity-50">{t('account.wallet.requestWithdrawal')}</button></div>
    </div>
    {(walletError || walletNotice) && <p role={walletError ? 'alert' : 'status'} className={`mt-3 text-xs ${walletError ? 'text-negative' : 'text-positive'}`}>{walletError || walletNotice}</p>}
    {account?.walletRequests?.length ? <div className="mt-5 border-t border-white/8 pt-4"><h3 className="text-sm font-semibold">{t('account.wallet.requestHistory')}</h3><ul className="mt-2 space-y-2">{account.walletRequests.slice(0,5).map(request => <li key={request.id} className="flex flex-wrap justify-between gap-2 text-xs"><span>{t(`account.wallet.request.${request.kind}`)} · {formatUsdc(request.amount)} · {request.reference}</span><span className={request.status === 'approved' ? 'text-positive' : request.status === 'rejected' ? 'text-negative' : 'text-amber-300'}>{t(`account.wallet.requestStatus.${request.status}`)}</span></li>)}</ul></div> : null}
    {loan ? <div className="mt-5 rounded-[14px] border border-white/8 bg-ink-900 p-4">
      <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-primary">{t('account.wallet.activeLoan')}</h3><span className="text-[12px] font-semibold text-brand-light">{repaymentLabel}</span></div>
      <dl className="mt-3 grid gap-3 text-[13px] sm:grid-cols-3"><Metric label={t('account.wallet.amountDue')} value={loan.fundedAt ? formatUsdc(loan.amountDue) : '—'} /><Metric label={t('account.wallet.dueDate')} value={date} /><Metric label={t('account.wallet.originalAmount')} value={formatUsdc(loan.amount)} /></dl>
      {loan.repaymentStatus === 'pending_review' ? <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-amber-300">{t('account.wallet.awaitingReview', { reference: loan.repaymentReference ?? '' })}</p> : loan.repaymentStatus === 'repaid' ? <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-positive">{t('account.wallet.repaid')}</p> : (loan.repaymentStatus === 'due' || loan.repaymentStatus === 'overdue' || loan.repaymentStatus === 'rejected') ? <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-secondary">{repaymentAccount ? t('account.wallet.repaymentDepositPending') : t('account.wallet.repaymentDepositInfo')}</p> : null}
      {loan.repaymentAdminNote && <p className="mt-3 text-[12px] text-secondary">{loan.repaymentAdminNote}</p>}
    </div> : <p className="mt-5 rounded-[12px] border border-white/8 bg-ink-900 p-4 text-[13px] text-secondary">{t('account.wallet.noActiveLoan', { count: account?.repaidLoans ?? 0 })}</p>}
  </section>
}

function Metric({ label, value }: { label: string; value: string }) { return <div><dt className="text-[11px] text-muted">{label}</dt><dd className="mt-1 text-[14px] font-semibold text-primary">{value}</dd></div> }
