import { useMemo, useState } from 'react'
import { COLLATERALS, LOAN_LIMITS } from '../../data/loan'
import { computeQuote } from '../../lib/loan'
import { formatPercent, formatUsdc, formatUnits } from '../../lib/format'
import { submitLoanApplication } from '../../lib/loan-api'
import { useT } from '../../i18n'

/**
 * Formulaire de demande de prêt, en étapes.
 *
 * Le client remplit, clique sur « Suivant » jusqu'au récapitulatif, puis
 * confirme : la demande part alors à l'administration, qui décide.
 * Aucune décision n'est prise côté client : le serveur recalcule tout et
 * renvoie les montants affichés.
 */

const STEP_KEYS = [
  'loan.wizard.step.amount',
  'loan.wizard.step.duration',
  'loan.wizard.step.collateral',
  'loan.wizard.step.purpose',
  'loan.wizard.step.summary',
] as const

export function LoanWizard({
  onSubmitted,
  onAgeConfirmed,
}: {
  onSubmitted: () => void
  onAgeConfirmed?: () => void
}) {
  const [step, setStep] = useState(0)
  const [amount, setAmount] = useState(20_000)
  const [months, setMonths] = useState(12)
  const [symbol, setSymbol] = useState('BTC')
  const [purpose, setPurpose] = useState('')
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const t = useT()

  const quote = useMemo(
    () => computeQuote({ amount, months, collateralSymbol: symbol }),
    [amount, months, symbol],
  )

  const asset = COLLATERALS.find((c) => c.symbol === symbol)!
  /** La garantie exigée vaut le montant du prêt divisé par le LTV de l'actif. */
  const guaranteePercent = quote.ltvMax > 0 ? (quote.collateralValue / quote.amount) * 100 : 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await submitLoanApplication({
        amount: quote.amount,
        months: quote.months,
        collateralSymbol: quote.asset.symbol,
        purpose,
      })
      onSubmitted()
      onAgeConfirmed?.()
      setStep(0)
      setPurpose('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t('loan.wizard.error.submitFailed'))
    } finally {
      setBusy(false)
    }
  }

  const buttonClass =
    'h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50'

  return (
    <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
      <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
        {t('loan.wizard.title')}
      </h2>
      <p className="mt-1.5 text-[13px] leading-5 text-secondary">
        {t('loan.wizard.intro')}
      </p>

      {/* Progression */}
      <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1">
        {STEP_KEYS.map((labelKey, index) => (
          <li key={labelKey} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                index === step
                  ? 'bg-brand text-primary'
                  : index < step
                    ? 'bg-brand/25 text-brand-light'
                    : 'bg-white/6 text-muted'
              }`}
            >
              {index + 1}
            </span>
            <span
              className={`text-[12px] ${index === step ? 'font-semibold text-primary' : 'text-muted'}`}
            >
              {t(labelKey)}
            </span>
            {index < STEP_KEYS.length - 1 && (
              <span className="mx-1 h-px w-5 bg-white/10" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className="mt-6 border-t border-white/8 pt-6">
        {step === 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <label className="text-[13px] font-medium text-secondary" htmlFor="loan-amount">
                {t('loan.wizard.amount.label')}
              </label>
              <span className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
                {formatUsdc(amount)}
              </span>
            </div>
            <input
              id="loan-amount"
              type="range"
              min={LOAN_LIMITS.minAmountUsdc}
              max={LOAN_LIMITS.maxAmountUsdc}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand"
            />
            <div className="mt-2 flex justify-between text-[11px] text-muted">
              <span>{formatUsdc(LOAN_LIMITS.minAmountUsdc)}</span>
              <span>{formatUsdc(LOAN_LIMITS.maxAmountUsdc)}</span>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-medium text-secondary">
                {t('loan.field.duration')}
              </span>
              <span className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
                {t('loan.wizard.duration.value', { months })}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {LOAN_LIMITS.durationPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonths(preset)}
                  className={`h-9 rounded-[8px] text-[14px] font-semibold transition-colors ${
                    months === preset
                      ? 'bg-brand text-primary'
                      : 'bg-white/6 text-secondary hover:text-primary'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="range"
              aria-label={t('loan.wizard.duration.aria')}
              min={LOAN_LIMITS.minMonths}
              max={LOAN_LIMITS.maxMonths}
              step={1}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand"
            />
          </div>
        )}

        {step === 2 && (
          <div>
            <span className="text-[13px] font-medium text-secondary">
              {t('loan.field.collateral')}
            </span>
            <p className="mt-1 text-[12px] leading-4 text-muted">
              {t('loan.wizard.collateral.hint')}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {COLLATERALS.map((c) => (
                <button
                  key={c.symbol}
                  type="button"
                  onClick={() => setSymbol(c.symbol)}
                  className={`flex flex-col items-center gap-1 rounded-[8px] border px-3 py-3 text-[14px] font-semibold transition-colors ${
                    symbol === c.symbol
                      ? 'border-brand bg-brand/15 text-primary'
                      : 'border-white/8 bg-white/[0.02] text-secondary hover:text-primary'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full" style={{ background: c.color }} />
                  {c.symbol}
                </button>
              ))}
            </div>

            <dl className="mt-4 grid gap-2 border-t border-white/8 pt-4 text-[12px] sm:grid-cols-2">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.ltvMax')}</dt>
                <dd className="font-semibold text-secondary">{formatPercent(quote.ltvMax, 0)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.liquidationThreshold')}</dt>
                <dd className="font-semibold text-secondary">
                  {formatPercent(quote.liquidationLtv, 0)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.wizard.field.collateralToDeposit')}</dt>
                <dd className="font-semibold text-secondary">
                  {formatUsdc(quote.collateralValue)} ({formatUnits(quote.collateralUnits)}{' '}
                  {asset.symbol})
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.wizard.field.equivalently')}</dt>
                <dd className="font-semibold text-secondary">
                  {t('loan.wizard.equivalently', { percent: formatPercent(guaranteePercent, 0) })}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="text-[13px] font-medium text-secondary" htmlFor="loan-purpose">
              {t('loan.wizard.purpose.label')}{' '}
              <span className="text-muted">{t('loan.wizard.purpose.optional')}</span>
            </label>
            <textarea
              id="loan-purpose"
              rows={4}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={t('loan.wizard.purpose.placeholder')}
              className="mt-2 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 py-2 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
            />
            <p className="mt-2 text-[11px] text-muted">
              {t('loan.wizard.purpose.hint')}
            </p>
          </div>
        )}

        {step === 4 && (
          <div>
            <h3 className="text-[15px] font-semibold text-primary">
              {t('loan.wizard.summary.title')}
            </h3>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.amount')}</dt>
                <dd className="font-semibold text-primary">{formatUsdc(quote.amount)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.duration')}</dt>
                <dd className="font-semibold text-primary">
                  {t('loan.wizard.duration.value', { months: quote.months })}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.apr')}</dt>
                <dd className="font-semibold text-primary">{formatPercent(quote.apr)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.monthlyPayment')}</dt>
                <dd className="font-semibold text-primary">{formatUsdc(quote.monthly)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.totalCost')}</dt>
                <dd className="font-semibold text-primary">{formatUsdc(quote.totalDue)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.collateral')}</dt>
                <dd className="font-semibold text-primary">
                  {quote.asset.symbol} · {formatUsdc(quote.collateralValue)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.collateralRequired')}</dt>
                <dd className="font-semibold text-primary">
                  {formatUnits(quote.collateralUnits)} {quote.asset.symbol}
                </dd>
              </div>
            </dl>

            <p className="mt-4 rounded-[10px] border border-white/8 bg-white/[0.02] p-3 text-[12px] leading-4 text-muted">
              {t('loan.wizard.summary.aprNote')}
            </p>

            <label className="mt-4 flex items-start gap-2 text-[12px] leading-4 text-secondary">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              {t('loan.wizard.ageConfirmation')}
            </label>
          </div>
        )}
      </div>

      {error && <p className="mt-4 text-[13px] font-medium text-negative">{error}</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || busy}
          className="h-10 rounded-[10px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
        >
          {t('loan.wizard.action.back')}
        </button>

        {step < STEP_KEYS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className={buttonClass}
          >
            {t('loan.wizard.action.next')}
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={busy || !ageConfirmed}
            className={buttonClass}
          >
            {busy ? t('loan.wizard.action.sending') : t('loan.wizard.action.confirm')}
          </button>
        )}
      </div>
    </div>
  )
}
