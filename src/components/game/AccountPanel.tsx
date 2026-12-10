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
      setError(e instanceof Error ? e.message : 'Action impossible.')
    } finally {
      setBusy(false)
    }
  }

  const savePayout = () =>
    run(async () => {
      const { session: updated } = await savePayoutSettings(address, password)
      onSession(updated)
      setPassword('')
      setNotice('Paramètres de payout enregistrés.')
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
      setNotice('Demande de retrait envoyée : le montant est réservé sur votre solde.')
    })

  const deposit = () =>
    run(async () => {
      const { session: updated } = await requestDeposit(Number(depositAmount))
      onSession(updated)
      setDepositAmount('')
      setNotice('Demande de dépôt envoyée : le service client la traite.')
    })

  if (!session) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[14px] text-secondary">Chargement du compte…</p>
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
          Gérer mon prêt →
        </Link>
      </div>

      {/* Payout */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">Paramètres de payout</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">
          Votre adresse de destination et le mot de passe qui autorise vos retraits. Le mot de passe
          n&apos;est jamais stocké en clair.
        </p>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-address">
          Adresse de portefeuille
        </label>
        <input
          id="payout-address"
          className={inputClass}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={session.payout.address || 'Adresse de destination'}
          autoComplete="off"
        />

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-password">
          Mot de passe de retrait
        </label>
        <input
          id="payout-password"
          type="password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8 caractères minimum"
          autoComplete="new-password"
        />

        <button onClick={savePayout} disabled={busy} className={buttonClass}>
          {session.payout.configured ? 'Mettre à jour' : 'Enregistrer'}
        </button>
        {session.payout.configured && (
          <p className="mt-2 text-[11px] text-muted">
            Adresse enregistrée : <span className="text-secondary">{session.payout.address}</span>
          </p>
        )}
      </div>

      {/* Retrait */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">Retrait</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">
          Le montant est réservé immédiatement sur votre solde de jeu, puis envoyé par le service
          client à l&apos;adresse enregistrée.
        </p>

        <div className="mt-3 flex items-baseline justify-between text-[11px] text-muted">
          <span>Solde disponible</span>
          <span className="font-semibold text-secondary">{formatUsdc(session.balance)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-[11px] text-muted">
          <span>Retiré aujourd&apos;hui</span>
          <span className="font-semibold text-secondary">
            {formatUsdc(session.withdrawalToday)} / {formatUsdc(session.limits.dailyWithdrawal)}
          </span>
        </div>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="withdraw-amount">
          Montant (USDC)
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
          Mot de passe de retrait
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
          Demander le retrait
        </button>
      </div>

      {/* Dépôt */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">Dépôt</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">
          Déclarez votre dépôt : le service client le traite et crédite votre portefeuille USDC.
        </p>

        <label className="mt-3 block text-[11px] text-secondary" htmlFor="deposit-amount">
          Montant (USDC)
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
          Demander le dépôt
        </button>

        {session.requests.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-white/8 pt-3">
            {session.requests.slice(0, 4).map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className="text-secondary">
                  {r.kind === 'deposit' ? 'Dépôt' : 'Retrait'} · {formatUsdc(r.amount)}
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
                    ? 'Traité'
                    : r.status === 'rejected'
                      ? 'Refusé'
                      : 'En attente'}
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
