import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LoanRequests } from '../components/pret/LoanRequests'
import { LoanWizard } from '../components/pret/LoanWizard'
import {
  fetchLoanApplications,
  type LoanApplication,
} from '../lib/loan-api'
import { useT } from '../i18n'
import { supabase } from '../lib/supabase'

export function LoanApplicationPage() {
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [error, setError] = useState<string | null>(null)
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
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 text-[13px] font-medium text-negative">
            {error}
          </p>
        )}

      </div>
    </main>
  )
}
