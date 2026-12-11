import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  requestDeposit,
  requestWithdrawal,
  savePayoutSettings,
  type SessionState,
} from '../../lib/game-api'
import { fetchLoanApplications, type LoanApplication } from '../../lib/loan-api'
import { LoanSummary } from '../pret/LoanSummary'
import { formatUsdc } from '../../lib/format'
import { useT } from '../../i18n'

/**
 * Compte de jeu : paramètres de payout (adresse + mot de passe de retrait),
 * demande de retrait, demande de dépôt et historique des demandes.
 * La ligne « Prêt » rappelle le montant gelé et la garantie constituée.
 */
export function AccountPanel({
  session,
  onSession,
}: {
  session: SessionState | null
  onSession: (session: SessionState) => void
}) {
  const t = useT()
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawPassword, setWithdrawPassword] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loan, setLoan] = useState<LoanApplication | null>(null)

  useEffect(() => {
    fetchLoanApplications()
      .then((data) => setLoan(data.loan))
      .catch(() => undefined)
  }, [])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('game.account.error.action'))
    } finally {
      setBusy(false)
    }
  }

  const savePayout = () =>
    run(async () => {
      const { session: updated } = await savePayoutSettings(address, password)
      onSession(updated)
      setPassword('')
      setNotice(t('game.account.payout.saved'))
    })

  const withdraw = () =>
    run(async () => {
      const { session: updated } = await requestWithdrawal(
        Number(withdrawAmount),
        withdrawPassword,
      )
      onSession(updated)
      setWithdrawAmount('')
      setWithdrawPassword('')
      setNotice(t('game.account.withdraw.sent'))
    })

  const deposit = () =>
    run(async () => {
      const { session: updated } = await requestDeposit(Number(depositAmount))
      onSession(updated)
      setDepositAmount('')
      setNotice(t('game.account.deposit.sent'))
    })

  if (!session) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[14px] text-secondary">{t('game.account.loading')}</p>
      </div>
    )
  }

  const inputClass =
    'mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none'
  const buttonClass =
    'mt-3 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50'

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Ligne « Prêt » */}
      <div>
        <LoanSummary loan={loan} />
        <Link
          to="/pret/demande"
          className="mt-2 inline-block text-[12px] font-semibold text-brand-light transition-colors hover:text-primary"
        >
          {t('game.account.manageLoan')}
        </Link>
      </div>

      {/* Payout */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('game.account.payout.title')}</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('game.account.payout.intro')}</p>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-address">
          {t('game.account.payout.address')}
        </label>
        <input
          id="payout-address"
          className={inputClass}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={session.payout.address || t('game.account.payout.addressPlaceholder')}
          autoComplete="off"
        />

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-password">
          {t('game.account.password.label')}
        </label>
        <input
          id="payout-password"
          type="password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t('game.account.password.placeholder')}
          autoComplete="new-password"
        />

        <button onClick={savePayout} disabled={busy} className={buttonClass}>
          {session.payout.configured
            ? t('game.account.payout.update')
            : t('game.account.payout.save')}
        </button>
        {session.payout.configured && (
          <p className="mt-2 text-[11px] text-muted">
            {t('game.account.payout.savedAddress', { address: session.payout.address })}
          </p>
        )}
      </div>

      {/* Retrait */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('game.account.withdraw.title')}</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('game.account.withdraw.intro')}</p>

        <div className="mt-3 flex items-baseline justify-between text-[11px] text-muted">
          <span>{t('game.account.withdraw.balance')}</span>
          <span className="font-semibold text-secondary">{formatUsdc(session.balance)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-[11px] text-muted">
          <span>{t('game.account.withdraw.today')}</span>
          <span className="font-semibold text-secondary">
            {formatUsdc(session.withdrawalToday)} / {formatUsdc(session.limits.dailyWithdrawal)}
          </span>
        </div>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="withdraw-amount">
          {t('game.account.amount')}
        </label>
        <input
          id="withdraw-amount"
          className={inputClass}
          value={withdrawAmount}
          onChange={(e) => setWithdrawAmount(e.target.value)}
          inputMode="decimal"
          placeholder="0.00"
        />

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="withdraw-password">
          {t('game.account.password.label')}
        </label>
        <input
          id="withdraw-password"
          type="password"
          className={inputClass}
          value={withdrawPassword}
          onChange={(e) => setWithdrawPassword(e.target.value)}
          autoComplete="current-password"
        />

        <button onClick={withdraw} disabled={busy} className={buttonClass}>
          {t('game.account.withdraw.submit')}
        </button>
      </div>

      {/* Dépôt */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('game.account.deposit.title')}</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('game.account.deposit.intro')}</p>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="deposit-amount">
          {t('game.account.amount')}
        </label>
        <input
          id="deposit-amount"
          className={inputClass}
          value={depositAmount}
          onChange={(e) => setDepositAmount(e.target.value)}
          inputMode="decimal"
          placeholder="0.00"
        />

        <button onClick={deposit} disabled={busy} className={buttonClass}>
          {t('game.account.deposit.submit')}
        </button>

        {session.requests.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-white/8 pt-3">
            {session.requests.slice(0, 4).map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className="text-secondary">
                  {r.kind === 'deposit'
                    ? t('game.account.request.deposit')
                    : t('game.account.request.withdrawal')}{' '}
                  · {formatUsdc(r.amount)}
                </span>
                <span
                  className={
                    r.status === 'approved'
                      ? 'font-semibold text-positive'
                      : r.status === 'rejected'
                        ? 'font-semibold text-negative'
                        : 'font-semibold text-amber-300'
                  }
                >
                  {r.status === 'approved'
                    ? t('game.account.request.approved')
                    : r.status === 'rejected'
                      ? t('game.account.request.rejected')
                      : t('game.account.request.pending')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(error || notice) && (
        <p
          className={`lg:col-span-3 text-[13px] font-medium ${
            error ? 'text-negative' : 'text-positive'
          }`}
        >
          {error || notice}
        </p>
      )}
    </div>
  )
}
