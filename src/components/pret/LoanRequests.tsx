import { useEffect, useState } from 'react'
import {
  LOAN_WORKFLOW_KEYS,
  uploadLoanDocument,
  submitLoanCollateralEvidence,
  type LoanApplication,
} from '../../lib/loan-api'
import { formatPercent, formatUsdc, formatUnits } from '../../lib/format'
import { useT } from '../../i18n'
import { fetchPublicPlatformSettings, type PaymentMethod } from '../../lib/platform-settings'

/**
 * Panneau « Mes demandes » : l'historique du client, ses notifications et
 * les pièces à déposer. C'est ici que le client voit l'avancement de son
 * dossier et qu'il dépose les documents demandés par l'administration.
 */
export function LoanRequests({
  applications,
  onChanged,
  onRequestWithdrawal,
  busy = false,
}: {
  applications: LoanApplication[]
  onChanged: () => void
  onRequestWithdrawal?: (loan: LoanApplication) => void
  busy?: boolean
}) {
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)
  const [collateralInputs, setCollateralInputs] = useState<Record<string, { units: string; network: string; reference: string }>>({})
  const [collateralBusy, setCollateralBusy] = useState<string | null>(null)
  const [depositMethods, setDepositMethods] = useState<PaymentMethod[]>([])

  const t = useT()
  useEffect(() => { fetchPublicPlatformSettings().then(config => setDepositMethods(config.depositMethods)).catch(() => setDepositMethods([])) }, [])

  const upload = async (application: LoanApplication, slotId: string, file: File) => {
    setUploading(slotId)
    setError(null)
    try {
      await uploadLoanDocument(application.id, slotId, file)
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('loan.requests.error.uploadFailed'))
    } finally {
      setUploading(null)
    }
  }

  const submitCollateralEvidence = async (application: LoanApplication) => {
    const input = collateralInputs[application.id] ?? { units: String(application.collateralUnitsRequired), network: '', reference: '' }
    setCollateralBusy(application.id); setError(null)
    try {
      await submitLoanCollateralEvidence(application.id, { units: Number(input.units), network: input.network, reference: input.reference })
      onChanged()
    } catch (e) { setError(e instanceof Error ? e.message : t('loan.requests.error.uploadFailed')) }
    finally { setCollateralBusy(null) }
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
        <h2 className="text-[16px] font-semibold text-primary">{t('loan.requests.title')}</h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted">
          {t('loan.requests.empty.body')}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[16px] font-semibold text-primary">{t('loan.requests.title')}</h2>

      {error && <p className="text-[13px] font-medium text-negative">{error}</p>}

      {applications.map((application) => {
        const pendingDocuments = application.documents.filter((d) => d.status === 'pending')
        const notifications = application.notifications.slice(0, 3)
        const currentWorkflowStep = application.workflowStep ?? 2
        const intakeSteps = [1, 2, 3] as const
        const intakeComplete = [
          Boolean(application.applicant?.fullName && application.applicant.addressLine1 && application.applicant.nationality && application.applicant.residenceCountry) && !application.documents.some((d) => d.applicationStep === 1 && d.required && d.status !== 'uploaded'),
          Boolean(application.applicant?.profession && Number.isFinite(application.applicant.monthlyIncome)) && !application.documents.some((d) => d.applicationStep === 2 && d.required && d.status !== 'uploaded'),
          application.documents.filter((d) => d.applicationStep === 3 && d.required).every((d) => d.status === 'uploaded'),
        ]

        return (
          <article
            key={application.id}
            className="rounded-[16px] border border-white/8 bg-ink-850 p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-primary">
                {t('loan.requests.amountOverTerm', {
                  amount: formatUsdc(application.amount),
                  months: application.months,
                })}
              </h3>
              <span className="text-[12px] text-muted">
                {application.status === 'submitted' && t('loan.status.underReview')}
                {application.status === 'needs_documents' &&
                  t('loan.status.additionalDocumentsRequested')}
                {application.status === 'approved' && t('loan.status.approved')}
                {application.status === 'rejected' && t('loan.status.rejected')}
              </span>
            </div>

            {application.status === 'rejected' ? (
              <p className="mt-4 rounded-[10px] border border-negative/25 bg-negative/[0.05] p-3 text-[12px] font-semibold text-negative">{t('loan.workflow.rejected')}</p>
            ) : (
              <>
                <section className="mt-4 rounded-[12px] border border-white/8 bg-white/[0.02] p-4" aria-label={t('loan.wizard.progress')}>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[12px] font-semibold text-primary">{t('loan.wizard.progress')}</h4>
                    <span className="text-[11px] text-muted">{intakeComplete.filter(Boolean).length}/3</span>
                  </div>
                  <ol className="mt-3 grid grid-cols-3 gap-2">
                    {intakeSteps.map((intakeStep, index) => (
                      <li key={intakeStep} className="flex min-w-0 items-center gap-1.5">
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${intakeComplete[index] ? 'bg-positive text-ink-950' : 'bg-white/8 text-muted'}`}>{intakeComplete[index] ? '✓' : intakeStep}</span>
                        <span className={`text-[10px] leading-3 ${intakeComplete[index] ? 'text-positive' : 'text-muted'}`}>{t(`loan.wizard.applicationStep.${['personal', 'employment', 'loanKyc'][index]}`)}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="mt-3 rounded-[12px] border border-white/8 bg-white/[0.02] p-4" aria-label={t('loan.workflow.title')}>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[12px] font-semibold text-primary">{t('loan.workflow.title')}</h4>
                    <span className="text-[11px] text-muted">{Math.min(8, currentWorkflowStep - 1)}/8</span>
                  </div>
                  <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                    {LOAN_WORKFLOW_KEYS.map((key, index) => {
                      const stepNumber = index + 1
                      const complete = currentWorkflowStep > stepNumber
                      const current = currentWorkflowStep === stepNumber
                      return (
                        <li key={key} className="flex items-center gap-2">
                          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${complete ? 'bg-positive text-ink-950' : current ? 'bg-brand text-primary' : 'bg-white/8 text-muted'}`}>
                            {complete ? '✓' : stepNumber}
                          </span>
                          <span className={`text-[10px] leading-3 ${complete ? 'text-positive' : current ? 'font-semibold text-primary' : 'text-muted'}`}>{t(key)}</span>
                          {current && <span className="ml-auto text-[9px] text-brand-light">{t('loan.workflow.current')}</span>}
                        </li>
                      )
                    })}
                  </ol>
                </section>
              </>
            )}

            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[12px] sm:grid-cols-2">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.apr')}</dt>
                <dd className="font-semibold text-secondary">{formatPercent(application.apr)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.monthlyPayment')}</dt>
                <dd className="font-semibold text-secondary">{formatUsdc(application.monthly)}</dd>
              </div>
              {application.product !== 'starter' && <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.collateral')}</dt>
                <dd className="font-semibold text-secondary">{application.collateralSymbol}</dd>
              </div>}
              {application.product !== 'starter' && <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{t('loan.field.collateralRequired')}</dt>
                <dd className="font-semibold text-secondary">
                  {formatUsdc(application.collateralRequired)}
                </dd>
              </div>}
            </dl>

            {application.decisionNote && (
              <p className="mt-3 rounded-[10px] border border-white/8 bg-white/[0.02] p-3 text-[12px] leading-4 text-secondary">
                {application.decisionNote}
              </p>
            )}

            {/* Pièces à déposer */}
            {pendingDocuments.length > 0 && (
              <div className="mt-4 rounded-[12px] border border-amber-300/25 bg-amber-300/[0.04] p-4">
                <p className="text-[13px] font-semibold text-primary">
                  {t('loan.requests.documents.title', { count: pendingDocuments.length })}
                </p>
                <ul className="mt-3 space-y-3">
                  {pendingDocuments.map((document) => (
                    <li key={document.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] text-secondary">{document.label}</span>
                      <label className="cursor-pointer rounded-[8px] border border-white/12 px-3 py-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary">
                        {uploading === document.id
                          ? t('loan.requests.documents.uploading')
                          : t('loan.requests.documents.choose')}
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png,.webp"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) void upload(application, document.id, file)
                            e.target.value = ''
                          }}
                        />
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] text-muted">
                  {t('loan.requests.documents.formats')}
                </p>
              </div>
            )}

            {/* Pièces reçues */}
            {application.documents.some((d) => d.status === 'uploaded') && (
              <ul className="mt-4 space-y-1.5 border-t border-white/8 pt-3 text-[12px]">
                {application.documents
                  .filter((d) => d.status === 'uploaded')
                  .map((document) => (
                    <li key={document.id} className="flex items-center justify-between gap-3">
                      <span className="text-secondary">{document.label}</span>
                      <span className="text-positive">
                        {t('loan.requests.documents.received')}
                      </span>
                    </li>
                  ))}
              </ul>
            )}

            {/* Actions */}
            {application.status === 'approved' && application.product === 'growth' && application.workflowStep === 7 && !application.collateral && (
              <div className="mt-4 rounded-[12px] border border-white/8 bg-white/[0.02] p-4">
                {application.collateralEvidence?.status === 'pending_review' ? <p className="text-[12px] leading-5 text-amber-300">{t('loan.requests.collateral.pending', { network: application.collateralEvidence.network, reference: application.collateralEvidence.reference })}</p> : <>
                  <p className="text-[12px] leading-5 text-secondary">{t('loan.requests.collateral.instructions', { amount: formatUsdc(application.collateralRequired), units: formatUnits(application.collateralUnitsRequired), symbol: application.collateralSymbol })}</p>
                  {depositMethods.length > 0 && <div className="mt-3 rounded-lg border border-white/10 p-3"><p className="text-[11px] font-semibold text-primary">{t('loan.requests.depositMethods')}</p><ul className="mt-2 space-y-2">{depositMethods.map(method => <li key={method.id} className="text-[11px] text-secondary"><span className="font-semibold">{method.name} · {method.type}</span><code className="mt-1 block break-all rounded bg-black/20 p-2">{method.details}</code></li>)}</ul></div>}
                  <a className="mt-2 inline-block text-[11px] font-semibold text-brand-light underline" href="mailto:support@cryptoloan.it.com">support@cryptoloan.it.com</a>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <input aria-label={t('loan.requests.collateral.units')} type="number" min="0" step="any" value={(collateralInputs[application.id] ?? { units: String(application.collateralUnitsRequired), network: '', reference: '' }).units} onChange={e => setCollateralInputs(v => ({ ...v, [application.id]: { ...(v[application.id] ?? { units: String(application.collateralUnitsRequired), network: '', reference: '' }), units: e.target.value } }))} placeholder={t('loan.requests.collateral.units')} className="h-10 rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" />
                    <input aria-label={t('loan.requests.collateral.network')} value={(collateralInputs[application.id] ?? { units: '', network: '', reference: '' }).network} onChange={e => setCollateralInputs(v => ({ ...v, [application.id]: { ...(v[application.id] ?? { units: String(application.collateralUnitsRequired), network: '', reference: '' }), network: e.target.value } }))} placeholder={t('loan.requests.collateral.network')} className="h-10 rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" />
                  </div>
                  <input aria-label={t('loan.requests.collateral.reference')} value={(collateralInputs[application.id] ?? { units: '', network: '', reference: '' }).reference} onChange={e => setCollateralInputs(v => ({ ...v, [application.id]: { ...(v[application.id] ?? { units: String(application.collateralUnitsRequired), network: '', reference: '' }), reference: e.target.value } }))} placeholder={t('loan.requests.collateral.reference')} className="mt-2 h-10 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" />
                  <button type="button" onClick={() => void submitCollateralEvidence(application)} disabled={busy || collateralBusy === application.id} className="mt-3 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary disabled:opacity-50">{collateralBusy === application.id ? t('loan.requests.documents.uploading') : t('loan.requests.collateral.submit')}</button>
                </>}
                {application.collateralEvidence?.status === 'rejected' && <p className="mt-2 text-[12px] text-negative">{application.collateralEvidence.adminNote || t('loan.requests.collateral.rejected')}</p>}
              </div>
            )}

            {application.status === 'approved' && application.product === 'starter' && application.workflowStep >= 8 && !application.withdrawalRequestId && onRequestWithdrawal && (
              <button type="button" onClick={() => onRequestWithdrawal(application)} disabled={busy} className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">
                {t('loan.requests.action.requestWithdrawal', { amount: formatUsdc(application.amount) })}
              </button>
            )}

            {application.status === 'approved' && application.workflowStep >= 8 && application.collateral && (
              <div className="mt-4 rounded-[12px] border border-positive/25 bg-positive/[0.05] p-4">
                <p className="text-[12px] leading-4 text-secondary">
                  {t('loan.requests.collateralReady', {
                    amount: formatUsdc(application.collateral.valueUsdc),
                    units: formatUnits(application.collateral.units),
                    symbol: application.collateral.symbol,
                  })}
                </p>
                {!application.withdrawalRequestId && onRequestWithdrawal && (
                  <button
                    type="button"
                    onClick={() => onRequestWithdrawal(application)}
                    disabled={busy}
                    className="mt-3 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {t('loan.requests.action.requestWithdrawal', {
                      amount: formatUsdc(application.amount),
                    })}
                  </button>
                )}
              </div>
            )}

            {/* Notifications */}
            {notifications.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-white/8 pt-3">
                {notifications.map((notification) => (
                  <li key={notification.id} className="text-[12px] leading-4">
                    <span className="font-semibold text-secondary">{notification.title}</span>
                    <span className="text-muted"> — {notification.body}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        )
      })}
    </div>
  )
}
