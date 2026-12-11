import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { formatUsdc, formatToken } from '../lib/format'
import { fetchLoanApplications, type LoanApplication, type LoanStatus } from '../lib/loan-api'

/** Libellé et couleur d'un état de demande. */
const STATUS: Record<LoanStatus, { label: string; tone: string }> = {
  submitted: { label: 'En attente de décision', tone: 'text-brand-light' },
  needs_documents: { label: 'Pièces à fournir', tone: 'text-amber-300' },
  approved: { label: 'Approuvée', tone: 'text-positive' },
  rejected: { label: 'Refusée', tone: 'text-negative' },
}

/** Date de l'API (millisecondes) ou date Supabase (chaîne ISO). */
function formatDate(value: number | string): string {
  const date = typeof value === 'number' ? new Date(value) : new Date(value)
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

/** Une demande de prêt, résumée. */
function ApplicationRow({ application }: { application: LoanApplication }) {
  const status = STATUS[application.status]
  return (
    <li className="rounded-[12px] border border-white/8 bg-ink-900 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[15px] font-semibold text-primary">
          {formatUsdc(application.amount)} <span className="text-secondary">sur {application.months} mois</span>
        </p>
        <p className={`text-[13px] font-semibold ${status.tone}`}>{status.label}</p>
      </div>
      <p className="mt-1 text-[13px] text-secondary">
        APR {application.apr} % · mensualité {formatUsdc(application.monthly)} · déposée le{' '}
        {formatDate(application.createdAt)}
      </p>
      {application.collateral && (
        <p className="mt-1 text-[13px] text-secondary">
          Garantie : {formatToken(application.collateral.units)} {application.collateral.symbol} (
          {formatUsdc(application.collateral.valueUsdc)})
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
        setLoanError(error instanceof Error ? error.message : 'Demandes indisponibles.')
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
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }

    setPasswordBusy(true)
    try {
      await changePassword(password)
      setPassword('')
      setPasswordMessage('Mot de passe mis à jour.')
    } catch (error) {
      setPasswordError(
        translateAuthError(error instanceof Error ? error.message : 'Changement impossible.'),
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-[760px]">
          <p className="text-[13px] text-secondary">Chargement de ton compte…</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Mon compte</p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            Tu n’es pas connecté
          </h1>
          <p className="mt-3 text-[14px] leading-5 text-secondary">
            Connecte-toi pour retrouver tes demandes de prêt et ton dossier de compte.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/connexion" className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90">
              Log in
            </Link>
            <Link to="/inscription" className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-white/10 px-5 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10">
              Créer un compte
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
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Mon compte</p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            Connecté
          </h1>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-secondary">Adresse e-mail</dt>
              <dd className="mt-1 text-[15px] font-medium break-all text-primary">{user.email}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">Téléphone</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">{phone}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">Compte créé le</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-secondary">Adresse e-mail</dt>
              <dd className="mt-1 text-[15px] font-medium text-primary">
                {user.email_confirmed_at ? 'Confirmée' : 'En attente de confirmation'}
              </dd>
            </div>
          </dl>
          <button
            onClick={() => void signOut()}
            className="mt-7 h-10 rounded-[10px] border border-white/10 px-4 text-[14px] font-semibold text-secondary transition-colors hover:bg-white/10"
          >
            Se déconnecter
          </button>
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-semibold text-primary">Mes demandes de prêt</h2>
            <Link to="/pret/demande" className="text-[13px] font-semibold text-brand-light hover:underline">
              Nouvelle demande
            </Link>
          </div>

          {loan && (
            <div className="mt-5 rounded-[12px] border border-brand/30 bg-brand/[0.06] p-4">
              <p className="text-[13px] font-semibold text-brand-light">Ligne « Prêt »</p>
              <p className="mt-1 text-[15px] font-semibold text-primary">
                {formatUsdc(loan.frozenAmount)} <span className="text-secondary">crédités et gelés</span>
              </p>
              <p className="mt-1 text-[13px] text-secondary">
                Mensualité {formatUsdc(loan.monthly)} · APR {loan.apr} % ·{' '}
                {loan.collateral
                  ? `garantie de ${formatUsdc(loan.collateral.valueUsdc)} déposée`
                  : 'garantie à déposer'}
              </p>
            </div>
          )}

          {loanError && <p className="mt-4 text-[13px] text-negative">{loanError}</p>}

          {applications.length === 0 ? (
            <p className="mt-5 text-[14px] text-secondary">
              Aucune demande pour l’instant. Tu peux en déposer une à tout moment.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {applications.map((application) => (
                <ApplicationRow key={application.id} application={application} />
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-primary">Sécurité</h2>
          <p className="mt-2 text-[13px] text-secondary">
            Choisis un nouveau mot de passe d’au moins 8 caractères.
          </p>
          <form className="mt-5 space-y-4" onSubmit={submitPassword}>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="account-password">
                Nouveau mot de passe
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
                placeholder="8 caractères minimum"
              />
            </div>
            {passwordMessage && <p className="text-[13px] text-positive">{passwordMessage}</p>}
            {passwordError && <p className="text-[13px] text-negative">{passwordError}</p>}
            <button
              type="submit"
              disabled={passwordBusy}
              className="h-11 rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {passwordBusy ? 'Mise à jour…' : 'Changer le mot de passe'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
