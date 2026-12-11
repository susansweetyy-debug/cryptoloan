import { useCallback, useEffect, useState } from 'react'
import {
  fetchSession,
  requestDeposit,
  requestWithdrawal,
  transferFunds,
  type SessionState,
} from '../../lib/game-api'
import { formatUsdc } from '../../lib/format'
import { useT } from '../../i18n'

/** Montant transféré en un clic depuis le portefeuille. */
const TRANSFER_STEP = 100

/**
 * Gestion des fonds : solde de jeu, transfert depuis le portefeuille,
 * demande de retrait, demande de dépôt et suivi des demandes.
 *
 * C'est le compte qui pilote l'argent ; la page de jeu ne s'en occupe plus.
 */
export function FundsPanel() {
  const t = useT()
  const [session, setSession] = useState<SessionState | null>(null)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawPassword, setWithdrawPassword] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const load = useCallback(() => {
    fetchSession()
      .then(setSession)
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    load()
  }, [load])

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

  const transfer = () =>
    run(async () => {
      setSession(await transferFunds(TRANSFER_STEP))
      setNotice(t('game.balance.transferred', { amount: formatUsdc(TRANSFER_STEP) }))
    })

  const withdraw = () =>
    run(async () => {
      const { session: updated } = await requestWithdrawal(
        Number(withdrawAmount),
        withdrawPassword,
      )
      setSession(updated)
      setWithdrawAmount('')
      setWithdrawPassword('')
      setNotice(t('game.account.withdraw.sent'))
    })

  const deposit = () =>
    run(async () => {
      const { session: updated } = await requestDeposit(Number(depositAmount))
      setSession(updated)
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
      {/* Solde de jeu et transfert */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('game.balance.label')}</h3>

        <div className="mt-3 flex items-baseline justify-between text-[11px] text-muted">
          <span>{t('game.account.withdraw.balance')}</span>
          <span className="font-semibold text-secondary">{formatUsdc(session.balance)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-[11px] text-muted">
          <span>{t('game.transfer.todayLabel')}</span>
          <span className="font-semibold text-secondary">
            {formatUsdc(session.transferToday)} / {formatUsdc(session.limits.dailyTransfer)}
          </span>
        </div>

        <button onClick={transfer} disabled={busy} className={buttonClass}>
          {t('game.transfer.button', { amount: formatUsdc(TRANSFER_STEP) })}
        </button>
      </div>

      {/* Retrait */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('game.account.withdraw.title')}</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('game.account.withdraw.intro')}</p>

        <div className="mt-3 flex items-baseline justify-between text-[11px] text-muted">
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
