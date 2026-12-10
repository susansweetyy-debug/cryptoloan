import { formatUsdc, formatPercent } from '../../lib/format'
import type { LoanApplication } from '../../lib/loan-api'

/**
 * Ligne « Prêt » du compte.
 *
 * Le montant du prêt est crédité mais **gelé** : il est visible, il n'est
 * ni dépensable ni retirable tant que la garantie n'est pas constituée.
 * La garantie, c'est le collatéral du client — pas un frais : il reste sa
 * propriété et couvre le risque du prêt.
 */
export function LoanSummary({
  loan,
  onDepositCollateral,
  onRequestWithdrawal,
  busy = false,
}: {
  loan: LoanApplication | null
  onDepositCollateral?: (loan: LoanApplication) => void
  onRequestWithdrawal?: (loan: LoanApplication) => void
  busy?: boolean
}) {
  if (!loan) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">Prêt</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">
          Aucun prêt en cours. Vos demandes et vos garanties apparaîtront ici.
        </p>
      </div>
    )
  }

  const approved = loan.status === 'approved'
  const hasCollateral = Boolean(loan.collateral)
  const withdrawn = Boolean(loan.withdrawalRequestId)

  const state = !approved
    ? loan.status === 'rejected'
      ? { label: 'Refusée', tone: 'text-negative' }
      : loan.status === 'needs_documents'
        ? { label: 'Pièces demandées', tone: 'text-amber-300' }
        : { label: 'En cours d’instruction', tone: 'text-amber-300' }
    : withdrawn
      ? { label: 'Retrait demandé', tone: 'text-amber-300' }
      : hasCollateral
        ? { label: 'Retrait ouvert', tone: 'text-positive' }
        : { label: 'Montant gelé', tone: 'text-brand-light' }

  return (
    <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-primary">Prêt</h3>
        <span className={`text-[12px] font-semibold ${state.tone}`}>{state.label}</span>
      </div>

      <p className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-primary">
        {formatUsdc(loan.frozenAmount || loan.amount)}
      </p>
      <p className="mt-0.5 text-[12px] text-muted">
        {approved
          ? 'Montant crédité sur votre compte, gelé tant que la garantie n’est pas constituée.'
          : 'Montant demandé, en attente de décision de l’administration.'}
      </p>

      <dl className="mt-4 space-y-2 border-t border-white/8 pt-3 text-[12px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Durée</dt>
          <dd className="font-semibold text-secondary">{loan.months} mois</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">APR</dt>
          <dd className="font-semibold text-secondary">{formatPercent(loan.apr)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Mensualité</dt>
          <dd className="font-semibold text-secondary">{formatUsdc(loan.monthly)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Collatéral</dt>
          <dd className="font-semibold text-secondary">{loan.collateralSymbol}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Garantie exigée</dt>
          <dd className="font-semibold text-secondary">
            {formatUsdc(loan.collateralRequired)} · {loan.collateralUnitsRequired.toLocaleString('fr-FR', {
              maximumFractionDigits: 6,
            })}{' '}
            {loan.collateralSymbol}
          </dd>
        </div>
        {loan.collateral && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted">Garantie déposée</dt>
            <dd className="font-semibold text-positive">
              {formatUsdc(loan.collateral.valueUsdc)} · {loan.collateral.symbol}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Seuil de liquidation</dt>
          <dd className="font-semibold text-secondary">{formatPercent(loan.liquidationLtv)}</dd>
        </div>
      </dl>

      {approved && !hasCollateral && onDepositCollateral && (
        <button
          onClick={() => onDepositCollateral(loan)}
          disabled={busy}
          className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Déposer la garantie ({formatUsdc(loan.collateralRequired)})
        </button>
      )}

      {approved && hasCollateral && !withdrawn && onRequestWithdrawal && (
        <button
          onClick={() => onRequestWithdrawal(loan)}
          disabled={busy}
          className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Demander le retrait ({formatUsdc(loan.amount)})
        </button>
      )}

      {approved && hasCollateral && withdrawn && (
        <p className="mt-4 text-[12px] leading-4 text-muted">
          Le service client envoie {formatUsdc(loan.amount)} vers votre adresse de destination.
        </p>
      )}
    </div>
  )
}
