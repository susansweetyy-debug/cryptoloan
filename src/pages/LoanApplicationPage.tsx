import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LoanSummary } from '../components/pret/LoanSummary'
import { LoanWizard } from '../components/pret/LoanWizard'
import { LoanRequests } from '../components/pret/LoanRequests'
import {
  depositLoanCollateral,
  fetchLoanApplications,
  requestLoanWithdrawal,
  type LoanApplication,
} from '../lib/loan-api'
import { fetchSession, requestDeposit, type SessionState } from '../lib/game-api'
import { formatUsdc } from '../lib/format'
import { useT } from '../i18n'
import { supabase } from '../lib/supabase'

/**
 * Espace « Demande de prêt » : le formulaire, la ligne « Prêt » du compte et
 * le suivi des dossiers.
 *
 * Rappel du circuit : demande → décision de l'administration → pièces
 * complémentaires → approbation (montant crédité **gelé**) → dépôt de la
 * garantie → retrait ouvert.
 */
export function LoanApplicationPage() {
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [loan, setLoan] = useState<LoanApplication | null>(null)
  const [session, setSession] = useState<SessionState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [withdrawFor, setWithdrawFor] = useState<LoanApplication | null>(null)
  const [withdrawPassword, setWithdrawPassword] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)

  const t = useT()

  const refresh = useCallback(async () => {
    const data = await fetchLoanApplications()
    setApplications(data.applications)
    setLoan(data.loan)
  }, [])

  useEffect(() => {
    refresh().catch((e) =>
      setError(
        e instanceof Error ? e.message : t('loan.application.error.serviceUnavailable'),
      ),
    )
    fetchSession()
      .then(setSession)
      .catch(() => undefined)
  }, [refresh, t])

  useEffect(() => {
    if (!supabase) {
      setAuthenticated(false)
      return
    }
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setAuthenticated(Boolean(data.session?.user))
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => {
      setAuthenticated(Boolean(authSession?.user))
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('loan.application.error.actionFailed'))
    } finally {
      setBusy(false)
    }
  }

  const depositCollateral = (target: LoanApplication) =>
    run(async () => {
      await depositLoanCollateral(target.id, target.collateralUnitsRequired)
      await refresh()
      setSession(await fetchSession())
      setNotice(t('loan.application.notice.collateralDeposited'))
    })

  const askWithdrawal = (target: LoanApplication) => {
    setWithdrawFor(target)
    setWithdrawPassword('')
    setError(null)
  }

  const confirmWithdrawal = () =>
    run(async () => {
      if (!withdrawFor) return
      await requestLoanWithdrawal(withdrawFor.id, withdrawPassword)
      setWithdrawFor(null)
      await refresh()
      setNotice(t('loan.application.notice.withdrawalRequested'))
    })

  const declareDeposit = () =>
    run(async () => {
      await requestDeposit(Number(depositAmount))
      setDepositAmount('')
      setNotice(t('loan.application.notice.depositRequested'))
    })

  const walletHolding = (symbol: string) =>
    session?.wallet.find((holding) => holding.symbol === symbol)

  return (
    <main className="bg-ink-900 pb-24 pt-10">
      <div className="container-content">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
          {t('loan.application.eyebrow')}
        </p>
        <h1 className="mt-3 text-balance max-w-[760px] text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-primary sm:text-[42px]">
          {t('loan.application.title')}
        </h1>
        <p className="mt-4 max-w-[680px] text-[15px] leading-6 text-secondary">
          {t('loan.application.intro')}
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <LoanSummary
            loan={loan}
            busy={busy}
            onDepositCollateral={depositCollateral}
            onRequestWithdrawal={askWithdrawal}
          />

          {/* Fonds disponibles : il faut de quoi constituer la garantie. */}
          <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
            <h3 className="text-[15px] font-semibold text-primary">
              {t('loan.application.funds.title')}
            </h3>
            <p className="mt-1.5 text-[12px] leading-4 text-muted">
              {t('loan.application.funds.hint')}
            </p>

            {session && (
              <ul className="mt-3 space-y-1.5 border-t border-white/8 pt-3 text-[12px]">
                {session.wallet.map((holding) => (
                  <li key={holding.symbol} className="flex items-baseline justify-between gap-3">
                    <span className="text-secondary">{holding.symbol}</span>
                    <span className="font-semibold text-secondary">
                      {formatUsdc(holding.valueUsdc)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {loan && !loan.collateral && loan.status === 'approved' && (
              <p className="mt-3 text-[11px] leading-4 text-muted">
                {t('loan.application.funds.collateralExpected', {
                  amount: formatUsdc(loan.collateralRequired),
                  symbol: loan.collateralSymbol,
                  wallet: formatUsdc(walletHolding(loan.collateralSymbol)?.valueUsdc ?? 0),
                })}
              </p>
            )}

            <label className="mt-3 block text-[11px] text-secondary" htmlFor="loan-deposit">
              {t('loan.application.funds.depositLabel')}
            </label>
            <input
              id="loan-deposit"
              className="mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              inputMode="decimal"
              placeholder="0.00"
            />
            <button
              type="button"
              onClick={declareDeposit}
              disabled={busy || !depositAmount}
              className="mt-3 h-10 w-full rounded-[10px] border border-white/12 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
            >
              {t('loan.application.funds.depositButton')}
            </button>
          </div>

          {/* Mot de passe de retrait : nécessaire pour le décaissement. */}
          <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
            <h3 className="text-[15px] font-semibold text-primary">
              {t('loan.application.withdrawal.title')}
            </h3>
            <p className="mt-1.5 text-[12px] leading-4 text-muted">
              {t('loan.application.withdrawal.hint')}
            </p>

            {session?.payout.configured ? (
              <p className="mt-3 rounded-[10px] border border-positive/25 bg-positive/[0.05] p-3 text-[12px] leading-4 text-secondary">
                {t('loan.application.withdrawal.addressSaved', {
                  address: session.payout.address,
                })}
              </p>
            ) : (
              <p className="mt-3 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.04] p-3 text-[12px] leading-4 text-secondary">
                {t('loan.application.withdrawal.addressMissing')}
              </p>
            )}

            <Link
              to="/jeux"
              className="mt-3 inline-block text-[12px] font-semibold text-brand-light transition-colors hover:text-primary"
            >
              {t('loan.application.withdrawal.openAccount')} →
            </Link>

            {withdrawFor && (
              <div className="mt-4 border-t border-white/8 pt-4">
                <label className="block text-[11px] text-secondary" htmlFor="loan-withdraw-password">
                  {t('loan.application.withdrawal.passwordLabel')}
                </label>
                <input
                  id="loan-withdraw-password"
                  type="password"
                  autoComplete="current-password"
                  className="mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                  value={withdrawPassword}
                  onChange={(e) => setWithdrawPassword(e.target.value)}
                  placeholder={t('loan.application.withdrawal.passwordPlaceholder')}
                />
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={confirmWithdrawal}
                    disabled={busy}
                    className="h-10 flex-1 rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {t('loan.application.withdrawal.confirm')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawFor(null)}
                    className="h-10 rounded-[10px] border border-white/12 px-4 text-[13px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    {t('loan.application.withdrawal.cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {(error || notice) && (
          <p
            className={`mt-4 text-[13px] font-medium ${error ? 'text-negative' : 'text-positive'}`}
          >
            {error || notice}
          </p>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {authenticated === null ? (
            <p className="rounded-[16px] border border-white/8 bg-ink-850 p-5 text-[13px] text-secondary">{t('account.loading')}</p>
          ) : authenticated ? (
            <LoanWizard onSubmitted={refresh} />
          ) : (
            <section className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
              <h2 className="text-[16px] font-semibold text-primary">{t('loan.application.authRequired.title')}</h2>
              <p className="mt-2 text-[13px] leading-5 text-secondary">{t('loan.application.authRequired.body')}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/connexion" className="rounded-[9px] bg-brand px-4 py-2 text-[12px] font-semibold text-primary">{t('nav.login')}</Link>
                <Link to="/inscription" className="rounded-[9px] border border-white/12 px-4 py-2 text-[12px] font-semibold text-secondary">{t('nav.createAccount')}</Link>
              </div>
            </section>
          )}
          <LoanRequests
            applications={applications}
            onChanged={refresh}
            busy={busy}
            onDepositCollateral={depositCollateral}
            onRequestWithdrawal={askWithdrawal}
          />
        </div>
      </div>
    </main>
  )
}
