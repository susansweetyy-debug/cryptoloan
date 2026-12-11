import { formatUsdc, formatPercent } from '../../lib/format'
import type { LoanApplication } from '../../lib/loan-api'
import { useT } from '../../i18n'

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
  const t = useT()

  if (!loan) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
        <h3 className="text-[15px] font-semibold text-primary">{t('loan.summary.title')}</h3>
        <p className="mt-1.5 text-[12px] leading-4 text-muted">
          {t('loan.summary.empty.body')}
        </p>
      </div>
    )
  }

  const approved = loan.status === 'approved'
  const hasCollateral = Boolean(loan.collateral)
  const withdrawn = Boolean(loan.withdrawalRequestId)

  const state = !approved
    ? loan.status === 'rejected'
      ? { label: t('loan.status.rejected'), tone: 'text-negative' }
      : loan.status === 'needs_documents'
        ? { label: t('loan.status.documentsRequested'), tone: 'text-amber-300' }
        : { label: t('loan.status.underReview'), tone: 'text-amber-300' }
    : withdrawn
      ? { label: t('loan.status.withdrawalRequested'), tone: 'text-amber-300' }
      : hasCollateral
        ? { label: t('loan.status.withdrawalOpen'), tone: 'text-positive' }
        : { label: t('loan.status.amountLocked'), tone: 'text-brand-light' }

  return (
    <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-primary">{t('loan.summary.title')}</h3>
        <span className={`text-[12px] font-semibold ${state.tone}`}>{state.label}</span>
      </div>

      <p className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-primary">
        {formatUsdc(loan.frozenAmount || loan.amount)}
      </p>
      <p className="mt-0.5 text-[12px] text-muted">
        {approved ? t('loan.summary.approvedNote') : t('loan.summary.pendingNote')}
      </p>

      <dl className="mt-4 space-y-2 border-t border-white/8 pt-3 text-[12px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.duration')}</dt>
          <dd className="font-semibold text-secondary">
            {t('loan.summary.duration', { months: loan.months })}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.apr')}</dt>
          <dd className="font-semibold text-secondary">{formatPercent(loan.apr)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.monthlyPayment')}</dt>
          <dd className="font-semibold text-secondary">{formatUsdc(loan.monthly)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.collateral')}</dt>
          <dd className="font-semibold text-secondary">{loan.collateralSymbol}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.collateralRequired')}</dt>
          <dd className="font-semibold text-secondary">
            {formatUsdc(loan.collateralRequired)} · {loan.collateralUnitsRequired.toLocaleString('fr-FR', {
              maximumFractionDigits: 6,
            })}{' '}
            {loan.collateralSymbol}
          </dd>
        </div>
        {loan.collateral && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted">{t('loan.field.collateralDeposited')}</dt>
            <dd className="font-semibold text-positive">
              {formatUsdc(loan.collateral.valueUsdc)} · {loan.collateral.symbol}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{t('loan.field.liquidationThreshold')}</dt>
          <dd className="font-semibold text-secondary">{formatPercent(loan.liquidationLtv)}</dd>
        </div>
      </dl>

      {approved && loan.workflowStep === 7 && !hasCollateral && onDepositCollateral && (
        <button
          onClick={() => onDepositCollateral(loan)}
          disabled={busy}
          className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {t('loan.summary.action.depositCollateral', {
            amount: formatUsdc(loan.collateralRequired),
          })}
        </button>
      )}

      {approved && loan.workflowStep === 8 && hasCollateral && !withdrawn && onRequestWithdrawal && (
        <button
          onClick={() => onRequestWithdrawal(loan)}
          disabled={busy}
          className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {t('loan.summary.action.requestWithdrawal', { amount: formatUsdc(loan.amount) })}
        </button>
      )}

      {approved && loan.workflowStep >= 8 && hasCollateral && withdrawn && (
        <p className="mt-4 text-[12px] leading-4 text-muted">
          {t('loan.summary.withdrawalPending', { amount: formatUsdc(loan.amount) })}
        </p>
      )}
    </div>
  )
}
