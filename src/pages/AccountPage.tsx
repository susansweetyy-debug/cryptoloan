import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { formatUsdc, formatToken } from '../lib/format'
import { fetchLoanApplications, type LoanApplication, type LoanStatus } from '../lib/loan-api'
import { useT } from '../i18n'

/** Libellé et couleur d'un état de demande. */
const STATUS: Record<LoanStatus, { labelKey: string; tone: string }> = {
  submitted: { labelKey: 'account.status.submitted', tone: 'text-brand-light' },
  needs_documents: { labelKey: 'account.status.needsDocuments', tone: 'text-amber-300' },
  approved: { labelKey: 'account.status.approved', tone: 'text-positive' },
  rejected: { labelKey: 'account.status.rejected', tone: 'text-negative' },
}

/** Date de l'API (millisecondes) ou date Supabase (chaîne ISO). */
function formatDate(value: number | string): string {
  const date = typeof value === 'number' ? new Date(value) : new Date(value)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

/** Une demande de prêt, résumée. */
function ApplicationRow({ application }: { application: LoanApplication }) {
  const t = useT()
  const status = STATUS[application.status]
  return (
    <li className="rounded-[12px] border border-white/8 bg-ink-900 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[15px] font-semibold text-primary">
          {formatUsdc(application.amount)}{' '}
          <span className="text-secondary">{t('account.application.term', { months: application.months })}</span>
        </p>
        <p className={`text-[13px] font-semibold ${status.tone}`}>{t(status.labelKey)}</p>
      </div>
      <p className="mt-1 text-[13px] text-secondary">
        {t('account.application.summary', {
          apr: application.apr,
          monthly: formatUsdc(application.monthly),
          date: formatDate(application.createdAt),
        })}
      </p>
      {application.collateral && (
        <p className="mt-1 text-[13px] text-secondary">
          {t('account.application.collateral', {
            units: formatToken(application.collateral.units),
            symbol: application.collateral.symbol,
            value: formatUsdc(application.collateral.valueUsdc),
          })}
        </p>
      )}
      {application.decisionNote && (
        <p className="mt-2 text-[13px] text-muted">{application.decisionNote}</p>
      )}
    </li>
  )
}

export function AccountPage() {
  const { user, loading, signOut, changePassword } = useAuth()
  const t = useT()
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [loan, setLoan] = useState<LoanApplication | null>(null)
  const [loanError, setLoanError] = useState('')
  const [password, setPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    fetchLoanApplications()
      .then((payload) => {
        if (!active) return
        setApplications(payload.applications)
        setLoan(payload.loan)
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoanError(error instanceof Error ? error.message : 'account.error.applicationsUnavailable')
      })
    return () => {
      active = false
    }
  }, [user])

  const submitPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (password.length < 8) {
      setPasswordError('account.error.passwordTooShort')
      return
    }

    setPasswordBusy(true)
    try {
      await changePassword(password)
      setPassword('')
      setPasswordMessage('account.password.updated')
    } catch (error) {
      setPasswordError(
        translateAuthError(error instanceof Error ? error.message : 'account.error.passwordChangeFailed'),
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-[760px]">
          <p className="text-[13px] text-secondary">{t('account.loading')}</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.title')}</p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            {t('account.signedOut.title')}
          </h1>
          <p className="mt-3 text-[14px] leading-5 text-secondary">
            {t('account.signedOut.subtitle')}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/connexion" className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90">
              {t('account.action.login')}
            </Link>
            <Link to="/inscription" className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-white/10 px-5 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10">
              {t('account.action.createAccount')}
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>
  const phone =
    user.phone || (typeof metadata.phone_number === 'string' ? metadata.phone_number : '') || '—'

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-[760px] space-y-6">
        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.title')}</p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            {t('account.signedIn.title')}
          </h1>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-secondary">{t('account.field.email')}</dt>
              <dd className="mt-1 text-[15px] font-medium break-all text-primary">{user.email}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">{t('account.field.phone')}</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">{phone}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">{t('account.field.createdAt')}</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">{t('account.field.email')}</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">
                {user.email_confirmed_at ? t('account.email.confirmed') : t('account.email.pending')}
              </dd>
            </div>
          </dl>
          <button
            onClick={() => void signOut()}
            className="mt-7 h-10 rounded-[10px] border border-white/10 px-4 text-[14px] font-semibold text-secondary transition-colors hover:bg-white/10"
          >
            {t('account.action.signOut')}
          </button>
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-semibold text-primary">{t('account.applications.title')}</h2>
            <Link to="/pret/demande" className="text-[13px] font-semibold text-brand-light hover:underline">
              {t('account.applications.newRequest')}
            </Link>
          </div>

          {loan && (
            <div className="mt-5 rounded-[12px] border border-brand/30 bg-brand/[0.06] p-4">
              <p className="text-[13px] font-semibold text-brand-light">{t('account.loan.title')}</p>
              <p className="mt-1 text-[15px] font-semibold text-primary">
                {formatUsdc(loan.frozenAmount)}{' '}
                <span className="text-secondary">{t('account.loan.creditedAndFrozen')}</span>
              </p>
              <p className="mt-1 text-[13px] text-secondary">
                {t('account.loan.summary', { monthly: formatUsdc(loan.monthly), apr: loan.apr })}{' · '}
                {loan.collateral
                  ? t('account.loan.collateralDeposited', { value: formatUsdc(loan.collateral.valueUsdc) })
                  : t('account.loan.collateralPending')}
              </p>
            </div>
          )}

          {loanError && <p className="mt-4 text-[13px] text-negative">{t(loanError)}</p>}

          {applications.length === 0 ? (
            <p className="mt-5 text-[14px] text-secondary">{t('account.applications.empty')}</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {applications.map((application) => (
                <ApplicationRow key={application.id} application={application} />
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-primary">{t('account.security.title')}</h2>
          <p className="mt-2 text-[13px] text-secondary">{t('account.security.hint')}</p>
          <form className="mt-5 space-y-4" onSubmit={submitPassword}>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="account-password">
                {t('account.password.label')}
              </label>
              <input
                id="account-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                placeholder={t('account.password.placeholder')}
              />
            </div>
            {passwordMessage && <p className="text-[13px] text-positive">{t(passwordMessage)}</p>}
            {passwordError && <p className="text-[13px] text-negative">{t(passwordError)}</p>}
            <button
              type="submit"
              disabled={passwordBusy}
              className="h-11 rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {passwordBusy ? t('account.password.updating') : t('account.password.submit')}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
