import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LoanRequests } from '../components/pret/LoanRequests'
import { LoanWizard } from '../components/pret/LoanWizard'
import {
  depositLoanCollateral,
  fetchLoanApplications,
  requestLoanWithdrawal,
  type LoanApplication,
} from '../lib/loan-api'
import { fetchSession, type SessionState } from '../lib/game-api'
import { useT } from '../i18n'
import { supabase } from '../lib/supabase'

export function LoanApplicationPage() {
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [session, setSession] = useState<SessionState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [withdrawFor, setWithdrawFor] = useState<LoanApplication | null>(null)
  const [withdrawPassword, setWithdrawPassword] = useState('')
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)

  const t = useT()

  const refresh = useCallback(async () => {
    const data = await fetchLoanApplications()
    setApplications(data.applications)
  }, [])

  useEffect(() => {
    refresh().catch((e) =>
      setError(e instanceof Error ? e.message : t('loan.application.error.serviceUnavailable')),
    )
    fetchSession().then(setSession).catch(() => undefined)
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

  return (
    <main className="bg-ink-900 pb-24 pt-10">
      <div className="container-content">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
          {t('loan.application.eyebrow')}
        </p>
        <h1 className="mt-3 max-w-[760px] text-balance text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-primary sm:text-[42px]">
          {t('loan.application.title')}
        </h1>
        <p className="mt-4 max-w-[680px] text-[15px] leading-6 text-secondary">
          {t('loan.application.intro')}
        </p>

        <div className="mt-8 max-w-[920px] space-y-6">
          {authenticated === null ? (
            <p className="rounded-[16px] border border-white/8 bg-ink-850 p-5 text-[13px] text-secondary">
              {t('account.loading')}
            </p>
          ) : authenticated ? (
            <LoanWizard onSubmitted={refresh} />
          ) : (
            <section className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
              <h2 className="text-[16px] font-semibold text-primary">
                {t('loan.application.authRequired.title')}
              </h2>
              <p className="mt-2 text-[13px] leading-5 text-secondary">
                {t('loan.application.authRequired.body')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/connexion" className="rounded-[9px] bg-brand px-4 py-2 text-[12px] font-semibold text-primary">
                  {t('nav.login')}
                </Link>
                <Link to="/inscription" className="rounded-[9px] border border-white/12 px-4 py-2 text-[12px] font-semibold text-secondary">
                  {t('nav.createAccount')}
                </Link>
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

        {(error || notice) && (
          <p role={error ? 'alert' : undefined} className={`mt-4 text-[13px] font-medium ${error ? 'text-negative' : 'text-positive'}`}>
            {error || notice}
          </p>
        )}

        {withdrawFor && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={(event) => { if (event.target === event.currentTarget) setWithdrawFor(null) }}
          >
            <section role="dialog" aria-modal="true" aria-labelledby="loan-withdraw-title" className="w-full max-w-md rounded-[16px] border border-white/10 bg-ink-850 p-5 shadow-2xl">
              <h2 id="loan-withdraw-title" className="text-[18px] font-semibold text-primary">
                {t('loan.application.withdrawal.title')}
              </h2>
              <p className="mt-2 text-[12px] leading-5 text-secondary">
                {t('loan.application.withdrawal.hint')}
              </p>
              {session?.payout.configured ? (
                <p className="mt-3 rounded-[10px] border border-positive/25 bg-positive/[0.05] p-3 text-[12px] leading-4 text-secondary">
                  {t('loan.application.withdrawal.addressSaved', { address: session.payout.address })}
                </p>
              ) : (
                <div className="mt-3 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.04] p-3 text-[12px] leading-4 text-secondary">
                  {t('loan.application.withdrawal.addressMissing')}{' '}
                  <Link to="/jeux" className="font-semibold text-brand-light hover:underline">
                    {t('loan.application.withdrawal.openAccount')} →
                  </Link>
                </div>
              )}
              <label className="mt-4 block text-[11px] text-secondary" htmlFor="loan-withdraw-password">
                {t('loan.application.withdrawal.passwordLabel')}
              </label>
              <input
                id="loan-withdraw-password"
                type="password"
                autoComplete="current-password"
                className="mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                value={withdrawPassword}
                onChange={(event) => setWithdrawPassword(event.target.value)}
                placeholder={t('loan.application.withdrawal.passwordPlaceholder')}
              />
              {error && <p role="alert" className="mt-3 text-[12px] font-medium text-negative">{error}</p>}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={confirmWithdrawal}
                  disabled={busy || !session?.payout.configured}
                  className="h-10 flex-1 rounded-[10px] bg-brand text-[13px] font-semibold text-primary disabled:opacity-50"
                >
                  {t('loan.application.withdrawal.confirm')}
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawFor(null)}
                  className="h-10 rounded-[10px] border border-white/12 px-4 text-[13px] font-semibold text-secondary"
                >
                  {t('loan.application.withdrawal.cancel')}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
