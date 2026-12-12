import { useEffect, useMemo, useState } from 'react'
import { COLLATERALS, LOAN_LIMITS } from '../../data/loan'
import { computeQuote } from '../../lib/loan'
import { formatPercent, formatUsdc, formatUnits } from '../../lib/format'
import { fetchLoanCreditProfile, submitLoanApplication, type LoanApplicant, type LoanCreditProfile } from '../../lib/loan-api'
import { useT } from '../../i18n'

const STEP_KEYS = [
  'loan.wizard.applicationStep.personal',
  'loan.wizard.applicationStep.employment',
  'loan.wizard.applicationStep.loanKyc',
] as const
const MAX_KYC_BYTES = 5 * 1024 * 1024

export function LoanWizard({
  onSubmitted,
  onAgeConfirmed,
}: {
  onSubmitted: () => void
  onAgeConfirmed?: () => void
}) {
  const [step, setStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [amount, setAmount] = useState(20_000)
  const [months, setMonths] = useState(12)
  const [symbol, setSymbol] = useState('BTC')
  const [creditProfile, setCreditProfile] = useState<LoanCreditProfile | null>(null)
  const [profileError, setProfileError] = useState('')
  const [purpose, setPurpose] = useState('')
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [identityDocument, setIdentityDocument] = useState<File | null>(null)
  const [proofOfAddress, setProofOfAddress] = useState<File | null>(null)
  const [applicant, setApplicant] = useState<LoanApplicant>({
    fullName: '', dateOfBirth: '', nationality: '', residenceCountry: '',
    addressLine1: '', addressLine2: '', city: '', postalCode: '',
    employmentStatus: 'employed', profession: '', employer: '',
    monthlyIncome: 0, incomeCurrency: 'USD',
  })

  const t = useT()
  useEffect(() => {
    fetchLoanCreditProfile().then((profile) => {
      setCreditProfile(profile)
      setAmount(profile.minAmount)
      setMonths(profile.product === 'starter' ? 1 : LOAN_LIMITS.minMonths)
      if (profile.product === 'growth') setSymbol('BTC')
    }).catch((error: unknown) => {
      setProfileError(error instanceof Error ? error.message : t('loan.wizard.error.submitFailed'))
    })
  }, [t])
  const quote = useMemo(
    () => {
      if (creditProfile?.product === 'starter') {
        const standard = computeQuote({ amount: 1_000, months: LOAN_LIMITS.minMonths, collateralSymbol: 'USDC' })
        return { ...standard, amount: 100, months: 1, apr: 0, monthly: 100, totalInterest: 0, totalDue: 100, collateralValue: 0, collateralUnits: 0, ltvMax: 0, ltvUsed: 0, liquidationLtv: 0, liquidationPrice: 0, liquidationDrop: 0, fees: { origination: 0, network: 0, total: 0 } }
      }
      return computeQuote({ amount, months, collateralSymbol: symbol })
    },
    [amount, months, symbol, creditProfile],
  )
  const asset = COLLATERALS.find((item) => item.symbol === symbol)!
  const updateApplicant = <K extends keyof LoanApplicant>(key: K, value: LoanApplicant[K]) =>
    setApplicant((current) => ({ ...current, [key]: value }))

  const validateFile = (file: File | null, label: string) => {
    if (!file) return t('loan.wizard.validation.fileRequired', { label })
    if (file.size > MAX_KYC_BYTES) return t('loan.wizard.validation.fileTooLarge', { label })
    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return t('loan.wizard.validation.fileType', { label })
    }
    return ''
  }

  const validateCurrentStep = () => {
    if (step === 0) {
      const age = (Date.now() - new Date(applicant.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
      if (!applicant.fullName.trim() || !applicant.dateOfBirth || !applicant.nationality.trim() ||
        !applicant.residenceCountry.trim() || !applicant.addressLine1.trim() || !applicant.city.trim() ||
        !applicant.postalCode.trim()) return t('loan.wizard.validation.personalRequired')
      if (!Number.isFinite(age) || age < 18) return t('loan.wizard.validation.age')
    }
    if (step === 1) {
      if (!applicant.profession.trim() || !applicant.incomeCurrency.trim() || applicant.monthlyIncome < 0 ||
        !Number.isFinite(applicant.monthlyIncome)) return t('loan.wizard.validation.employmentRequired')
      if (['employed', 'self_employed'].includes(applicant.employmentStatus) && !applicant.employer.trim()) {
        return t('loan.wizard.validation.employerRequired')
      }
    }
    if (step === 2) {
      const identityError = validateFile(identityDocument, t('loan.wizard.kyc.identity'))
      const addressError = validateFile(proofOfAddress, t('loan.wizard.kyc.addressProof'))
      if (identityError) return identityError
      if (addressError) return addressError
      if (!ageConfirmed) return t('loan.wizard.validation.termsRequired')
    }
    return ''
  }

  const goNext = () => {
    const validationError = validateCurrentStep()
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    setCompletedSteps((current) => current.includes(step) ? current : [...current, step])
    setStep((current) => Math.min(STEP_KEYS.length - 1, current + 1))
  }

  const chooseFile = (file: File | undefined, setFile: (value: File | null) => void, label: string) => {
    if (!file) return
    const validationError = validateFile(file, label)
    if (validationError) {
      setError(validationError)
      setFile(null)
      return
    }
    setError(null)
    setFile(file)
  }

  const submit = async () => {
    const validationError = validateCurrentStep()
    if (validationError || !identityDocument || !proofOfAddress) {
      setError(validationError || t('loan.wizard.error.submitFailed'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      await submitLoanApplication({
        amount: quote.amount,
        months: quote.months,
        collateralSymbol: quote.asset.symbol,
        purpose,
        applicant,
        identityDocument,
        proofOfAddress,
      })
      setCompletedSteps([0, 1, 2])
      onSubmitted()
      onAgeConfirmed?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('loan.wizard.error.submitFailed'))
    } finally {
      setBusy(false)
    }
  }

  const textClass = 'mt-1.5 h-10 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none'
  const labelClass = 'block text-[12px] font-medium text-secondary'
  const buttonClass = 'h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50'

  if (profileError) return <p role="alert" className="rounded-[16px] border border-negative/25 bg-ink-850 p-5 text-[13px] text-negative">{profileError}</p>
  if (!creditProfile) return <p className="rounded-[16px] border border-white/8 bg-ink-850 p-5 text-[13px] text-secondary">{t('account.loading')}</p>
  if (!creditProfile.canApply) return (
    <section className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
      <h2 className="text-[18px] font-semibold text-primary">{t('loan.credit.activeTitle')}</h2>
      <p className="mt-2 text-[13px] leading-5 text-secondary">{t('loan.credit.activeBody')}</p>
      <a href="/compte" className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-primary">{t('loan.credit.openAccount')}</a>
    </section>
  )

  return (
    <section className="rounded-[16px] border border-white/8 bg-ink-850 p-5 sm:p-6" aria-labelledby="loan-wizard-title">
      <h2 id="loan-wizard-title" className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
        {t('loan.wizard.title')}
      </h2>
      <p className="mt-1.5 text-[13px] leading-5 text-secondary">{t('loan.wizard.intro')}</p>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-[11px] text-muted">
          <span>{t('loan.wizard.progress')}</span>
          <span>{t('loan.wizard.progressCount', { current: Math.max(completedSteps.length, step) + (completedSteps.includes(step) ? 0 : 1), total: 3 })}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/8" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={completedSteps.length}>
          <div className="h-full rounded-full bg-positive transition-all" style={{ width: `${(completedSteps.length / 3) * 100}%` }} />
        </div>
        <ol className="mt-4 grid grid-cols-3 gap-2">
          {STEP_KEYS.map((key, index) => {
            const complete = completedSteps.includes(index)
            const active = step === index
            return (
              <li key={key}>
                <button type="button" onClick={() => index <= step && setStep(index)} className="flex w-full items-center gap-2 text-left" aria-current={active ? 'step' : undefined}>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${complete ? 'bg-positive text-ink-950' : active ? 'bg-brand text-primary' : 'bg-white/8 text-muted'}`}>
                    {complete ? '✓' : index + 1}
                  </span>
                  <span className={`text-[11px] leading-4 ${complete ? 'font-semibold text-positive' : active ? 'font-semibold text-primary' : 'text-muted'}`}>{t(key)}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mt-5 border-t border-white/8 pt-5">
        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>{t('loan.wizard.field.fullName')}<input autoComplete="name" className={textClass} value={applicant.fullName} onChange={(e) => updateApplicant('fullName', e.target.value)} /></label>
            <label className={labelClass}>{t('loan.wizard.field.dateOfBirth')}<input type="date" autoComplete="bday" className={textClass} value={applicant.dateOfBirth} onChange={(e) => updateApplicant('dateOfBirth', e.target.value)} /></label>
            <label className={labelClass}>{t('loan.wizard.field.nationality')}<input autoComplete="country-name" className={textClass} value={applicant.nationality} onChange={(e) => updateApplicant('nationality', e.target.value)} /></label>
            <label className={labelClass}>{t('loan.wizard.field.residenceCountry')}<input className={textClass} value={applicant.residenceCountry} onChange={(e) => updateApplicant('residenceCountry', e.target.value)} /></label>
            <label className={`${labelClass} sm:col-span-2`}>{t('loan.wizard.field.address')}<input autoComplete="address-line1" className={textClass} value={applicant.addressLine1} onChange={(e) => updateApplicant('addressLine1', e.target.value)} /></label>
            <label className={`${labelClass} sm:col-span-2`}>{t('loan.wizard.field.addressOptional')}<input autoComplete="address-line2" className={textClass} value={applicant.addressLine2} onChange={(e) => updateApplicant('addressLine2', e.target.value)} /></label>
            <label className={labelClass}>{t('loan.wizard.field.city')}<input autoComplete="address-level2" className={textClass} value={applicant.city} onChange={(e) => updateApplicant('city', e.target.value)} /></label>
            <label className={labelClass}>{t('loan.wizard.field.postalCode')}<input autoComplete="postal-code" className={textClass} value={applicant.postalCode} onChange={(e) => updateApplicant('postalCode', e.target.value)} /></label>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>{t('loan.wizard.field.employmentStatus')}
              <select className={textClass} value={applicant.employmentStatus} onChange={(e) => updateApplicant('employmentStatus', e.target.value as LoanApplicant['employmentStatus'])}>
                {(['employed', 'self_employed', 'unemployed', 'student', 'retired'] as const).map((value) => <option key={value} value={value}>{t(`loan.wizard.employment.${value}`)}</option>)}
              </select>
            </label>
            <label className={labelClass}>{t('loan.wizard.field.profession')}<input autoComplete="organization-title" className={textClass} value={applicant.profession} onChange={(e) => updateApplicant('profession', e.target.value)} /></label>
            {['employed', 'self_employed'].includes(applicant.employmentStatus) && <label className={`${labelClass} sm:col-span-2`}>{t('loan.wizard.field.employer')}<input autoComplete="organization" className={textClass} value={applicant.employer} onChange={(e) => updateApplicant('employer', e.target.value)} /></label>}
            <label className={labelClass}>{t('loan.wizard.field.monthlyIncome')}<input type="number" min="0" step="0.01" inputMode="decimal" className={textClass} value={applicant.monthlyIncome || ''} onChange={(e) => updateApplicant('monthlyIncome', e.target.value === '' ? 0 : Number(e.target.value))} /></label>
            <label className={labelClass}>{t('loan.wizard.field.incomeCurrency')}
              <select className={textClass} value={applicant.incomeCurrency} onChange={(e) => updateApplicant('incomeCurrency', e.target.value)}>
                {['USD', 'EUR', 'GBP', 'XOF', 'XAF', 'AED', 'Other'].map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <p className="text-[11px] leading-4 text-muted sm:col-span-2">{t('loan.wizard.incomePrivacy')}</p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            {creditProfile.product === 'starter' ? (
              <div className="rounded-[12px] border border-brand/25 bg-brand/[0.06] p-4">
                <div className="flex items-baseline justify-between gap-3"><h3 className="text-[14px] font-semibold text-primary">{t('loan.credit.starterTitle')}</h3><span className="text-[20px] font-bold text-primary">{formatUsdc(100)}</span></div>
                <p className="mt-2 text-[12px] leading-5 text-secondary">{t('loan.credit.starterTerms')}</p>
              </div>
            ) : (
              <>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label className="text-[13px] font-medium text-secondary" htmlFor="loan-amount">{t('loan.wizard.amount.label')}</label>
                <span className="text-[18px] font-semibold text-primary">{formatUsdc(amount)}</span>
              </div>
              <input id="loan-amount" type="range" min={creditProfile.minAmount} max={creditProfile.maxAmount} step={creditProfile.maxAmount > 5_000 ? 500 : 100} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand" />
              <div className="mt-1 flex justify-between text-[10px] text-muted"><span>{formatUsdc(creditProfile.minAmount)}</span><span>{formatUsdc(creditProfile.maxAmount)}</span></div>
              <p className="mt-2 text-[11px] text-secondary">{t('loan.credit.level', { level: creditProfile.level, repaid: creditProfile.repaidLoans, limit: formatUsdc(creditProfile.maxAmount) })}</p>
            </div>
            <div>
              <div className="flex items-baseline justify-between"><span className="text-[12px] font-medium text-secondary">{t('loan.field.duration')}</span><span className="text-[18px] font-semibold text-primary">{t('loan.wizard.duration.value', { months })}</span></div>
              <div className="mt-2 grid grid-cols-4 gap-2">{LOAN_LIMITS.durationPresets.map((preset) => <button key={preset} type="button" onClick={() => setMonths(preset)} className={`h-8 rounded-[8px] text-[13px] font-semibold ${months === preset ? 'bg-brand text-primary' : 'bg-white/6 text-secondary'}`}>{preset}</button>)}</div>
              <input type="range" aria-label={t('loan.wizard.duration.aria')} min={LOAN_LIMITS.minMonths} max={LOAN_LIMITS.maxMonths} step={1} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand" />
            </div>
            <div>
              <span className="text-[12px] font-medium text-secondary">{t('loan.field.collateral')}</span>
              <div className="mt-2 grid grid-cols-3 gap-2">{COLLATERALS.map((item) => <button key={item.symbol} type="button" onClick={() => setSymbol(item.symbol)} className={`flex items-center justify-center gap-2 rounded-[8px] border px-2 py-2 text-[13px] font-semibold ${symbol === item.symbol ? 'border-brand bg-brand/15 text-primary' : 'border-white/8 text-secondary'}`}><span className="h-3 w-3 rounded-full" style={{ background: item.color }} />{item.symbol}</button>)}</div>
              <p className="mt-2 text-[11px] leading-4 text-muted">{t('loan.wizard.collateral.hint')}</p>
              <p className="mt-1 text-[11px] text-secondary">{t('loan.wizard.field.collateralToDeposit')}: {formatUsdc(quote.collateralValue)} · {formatUnits(quote.collateralUnits)} {asset.symbol} ({formatPercent(quote.ltvMax, 0)} LTV)</p>
            </div>
              </>
            )}
            <label className={labelClass}>{t('loan.wizard.purpose.label')} <span className="text-muted">{t('loan.wizard.purpose.optional')}</span><textarea rows={2} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder={t('loan.wizard.purpose.placeholder')} className="mt-1.5 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" /></label>

            <div className="border-t border-white/8 pt-4">
              <h3 className="text-[14px] font-semibold text-primary">{t('loan.wizard.kyc.title')}</h3>
              <p className="mt-1 text-[11px] leading-4 text-muted">{t('loan.wizard.kyc.hint')}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {([
                  { labelKey: 'loan.wizard.kyc.identity', file: identityDocument, setter: setIdentityDocument },
                  { labelKey: 'loan.wizard.kyc.addressProof', file: proofOfAddress, setter: setProofOfAddress },
                ] as const).map(({ labelKey, file, setter }) => (
                  <label key={labelKey} className={`${labelClass} rounded-[10px] border border-white/8 p-3`}>
                    {t(labelKey)}
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="mt-2 block w-full text-[11px] text-secondary file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-2 file:py-1 file:text-[11px] file:text-primary" onChange={(e) => chooseFile(e.target.files?.[0], setter, t(labelKey))} />
                    <span className={`mt-2 block truncate text-[11px] ${file ? 'text-positive' : 'text-muted'}`}>{file ? `✓ ${file.name}` : t('loan.wizard.kyc.required')}</span>
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2 text-[11px] leading-4 text-secondary"><input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" />{t('loan.wizard.ageConfirmation')}</label>
          </div>
        )}
      </div>

      {error && <p role="alert" className="mt-4 text-[12px] font-medium text-negative">{error}</p>}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => { setError(null); setStep((current) => Math.max(0, current - 1)) }} disabled={step === 0 || busy} className="h-10 rounded-[10px] border border-white/12 px-5 text-[12px] font-semibold text-secondary disabled:opacity-40">{t('loan.wizard.action.back')}</button>
        {step < STEP_KEYS.length - 1 ? (
          <button type="button" onClick={goNext} className={buttonClass}>{t('loan.wizard.action.next')}</button>
        ) : (
          <button type="button" onClick={submit} disabled={busy || !ageConfirmed || !identityDocument || !proofOfAddress} className={buttonClass}>{busy ? t('loan.wizard.action.sending') : t('loan.wizard.action.confirm')}</button>
        )}
      </div>
    </section>
  )
}
