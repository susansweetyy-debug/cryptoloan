import { useCallback, useEffect, useState } from 'react'
import {
  decideAdminLoan,
  completeAdminLoanDisbursement,
  completeAdminLoanStep,
  downloadAdminDocument,
  fetchAdminLoans,
  requestAdminLoanDocument,
  LOAN_WORKFLOW_KEYS,
  type AdminLoanApplication,
} from '../lib/loan-api'
import { apiFetch } from '../lib/api'
import { fetchAdminUsers, type AdminUser } from '../lib/admin-users-api'
import { formatPercent, formatUsdc, formatUnits } from '../lib/format'
import { useT } from '../i18n'
import { getLocaleTag } from '../i18n/current'
import type { GameConfig } from '../lib/game-api'

/**
 * Back-office des demandes de prêt.
 *
 * Trois décisions : approuver (le montant est crédité mais gelé), refuser,
 * ou demander une pièce supplémentaire. Les dépôts et retraits en attente
 * se traitent au même endroit.
 *
 * La clé d'administration n'est jamais stockée côté serveur public : elle
 * reste dans l'onglet de l'administrateur.
 */

type AdminSession = {
  id: string
  balance: number
  pendingRequests: {
    id: string
    kind: 'deposit' | 'withdrawal'
    amount: number
    address: string
    source: 'game' | 'loan'
    loanApplicationId?: string
  }[]
}

const STATUS_LABEL: Record<string, string> = {
  submitted: 'account.admin.status.submitted',
  needs_documents: 'account.admin.status.needsDocuments',
  approved: 'account.admin.status.approved',
  rejected: 'account.admin.status.rejected',
}

export function AdminPage() {
  const t = useT()
  const [adminKey, setAdminKey] = useState('')
  const [applications, setApplications] = useState<AdminLoanApplication[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [sessions, setSessions] = useState<AdminSession[]>([])
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null)
  const [note, setNote] = useState('')
  const [documentLabel, setDocumentLabel] = useState('')
  const [documentStep, setDocumentStep] = useState<1 | 2 | 3>(3)
  const [workflowNote, setWorkflowNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [loans, gameSessions, registeredUsers, gameSettings] = await Promise.all([
      fetchAdminLoans(adminKey),
      apiFetch<{ sessions: AdminSession[] }>('/api/admin/game/sessions', {
        headers: { 'x-admin-key': adminKey },
      }),
      fetchAdminUsers(adminKey),
      apiFetch<{ config: GameConfig }>('/api/admin/game/config', {
        headers: { 'x-admin-key': adminKey },
      }),
    ])
    setApplications(loans.applications)
    setSessions(gameSessions.sessions)
    setUsers(registeredUsers.users)
    setGameConfig(gameSettings.config)
  }, [adminKey])

  useEffect(() => {
    if (!adminKey) return
    load().catch((e) => setError(e instanceof Error ? e.message : 'account.admin.error.load'))
  }, [adminKey, load])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'account.admin.error.action')
    } finally {
      setBusy(false)
    }
  }

  const updateCategory = (id: string, patch: Partial<GameConfig['sequence']['categories'][number]>) => {
    setGameConfig((current) => current ? {
      ...current,
      sequence: {
        ...current.sequence,
        categories: current.sequence.categories.map((category) =>
          category.id === id ? { ...category, ...patch } : category,
        ),
      },
    } : current)
  }

  const saveGameConfig = () => run(async () => {
    if (!gameConfig) return
    const result = await apiFetch<{ config: GameConfig }>('/api/admin/game/config', {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: gameConfig,
    })
    setGameConfig(result.config)
    setNotice('Réglages Crypto Jackpot enregistrés.')
  })

  const decide = (application: AdminLoanApplication, decision: 'approved' | 'rejected') =>
    run(async () => {
      await decideAdminLoan(adminKey, application.id, application.sessionId, decision, note)
      setNote('')
      await load()
      setNotice(
        decision === 'approved'
          ? 'account.admin.notice.approved'
          : 'account.admin.notice.rejected',
      )
    })

  const askDocument = (application: AdminLoanApplication) =>
    run(async () => {
      await requestAdminLoanDocument(
        adminKey,
        application.id,
        application.sessionId,
        documentLabel || t('account.admin.document.defaultLabel'),
        documentStep,
      )
      setDocumentLabel('')
      await load()
      setNotice('account.admin.notice.documentRequested')
    })

  const completeWorkflow = (application: AdminLoanApplication) =>
    run(async () => {
      await completeAdminLoanStep(
        adminKey,
        application.id,
        application.sessionId,
        application.workflowStep,
        workflowNote,
      )
      setWorkflowNote('')
      await load()
      setNotice('account.admin.notice.workflowStepCompleted')
    })

  const completeDisbursement = (application: AdminLoanApplication) =>
    run(async () => {
      if (!application.withdrawalRequestId) throw new Error('account.admin.error.disbursementMissing')
      await completeAdminLoanDisbursement(adminKey, application.id, application.sessionId, application.withdrawalRequestId)
      await load()
      setNotice('account.admin.notice.disbursementCompleted')
    })

  const resolveRequest = (
    sessionId: string,
    requestId: string,
    status: 'approved' | 'rejected',
  ) =>
    run(async () => {
      await apiFetch('/api/admin/game/request', {
        method: 'POST',
        headers: { 'x-admin-key': adminKey },
        body: { sessionId, requestId, status },
      })
      const matchingApplication = status === 'approved'
        ? applications.find((application) => application.sessionId === sessionId && application.withdrawalRequestId === requestId)
        : undefined
      if (matchingApplication) {
        await completeAdminLoanDisbursement(adminKey, matchingApplication.id, sessionId, requestId)
      }
      await load()
      setNotice(
        status === 'approved' ? 'account.admin.notice.requestHandled' : 'account.admin.notice.requestRejected',
      )
    })

  const download = (documentId: string) =>
    run(async () => {
      const { blob, filename } = await downloadAdminDocument(adminKey, documentId)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
    })

  const pendingRequests = sessions.flatMap((session) =>
    (session.pendingRequests ?? []).map((request) => ({
      ...request,
      sessionId: session.id,
    })),
  )

  return (
    <main className="bg-ink-900 pb-24 pt-10">
      <div className="container-content">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
          {t('account.admin.eyebrow')}
        </p>
        <h1 className="mt-3 text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
          {t('account.admin.title')}
        </h1>

        <label className="mt-6 block text-[12px] text-secondary" htmlFor="admin-key">
          {t('account.admin.key.label')}
        </label>
        <input
          id="admin-key"
          type="password"
          className="mt-2 h-10 w-full max-w-[420px] rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          placeholder="x-admin-key"
          autoComplete="off"
        />

        {error && <p className="mt-4 text-[13px] font-medium text-negative">{t(error)}</p>}
        {notice && <p className="mt-4 text-[13px] font-medium text-positive">{t(notice)}</p>}

        {adminKey && (
          <>
            {gameConfig && (
              <section className="mt-10 rounded-[16px] border border-brand/20 bg-ink-850 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-semibold text-primary">Crypto Jackpot — séquences</h2>
                    <p className="mt-1 text-[12px] text-secondary">12 000 grilles préenregistrées · 4 lignes × 5 colonnes · 1 000 variantes par catégorie</p>
                  </div>
                  <label className="text-[11px] text-secondary">Tours par séquence
                    <input type="number" min="1" max="100" className="mt-1 block h-9 w-24 rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[13px] text-primary" value={gameConfig.sequence.spins} onChange={(event) => setGameConfig({ ...gameConfig, sequence: { ...gameConfig.sequence, spins: Number(event.target.value) } })} />
                  </label>
                </div>
                <div className="mt-4 grid gap-3 rounded-[10px] border border-amber-400/20 bg-amber-400/[0.04] p-3 sm:grid-cols-3">
                  <label className="text-[10px] text-secondary">Tours gratuits Jackpot
                    <select className="mt-1 block h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={gameConfig.jackpot.freeSpins} onChange={(event) => setGameConfig({ ...gameConfig, jackpot: { ...gameConfig.jackpot, freeSpins: Number(event.target.value) as 4 | 5 } })}><option value="4">4 tours</option><option value="5">5 tours</option></select>
                  </label>
                  <label className="text-[10px] text-secondary">Couronnes pour déclencher (3–5)
                    <input type="number" min="3" max="5" className="mt-1 h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={gameConfig.jackpot.triggerCount} onChange={(event) => setGameConfig({ ...gameConfig, jackpot: { ...gameConfig.jackpot, triggerCount: Number(event.target.value) } })} />
                  </label>
                  <div className="text-[10px] text-secondary">Valeur USDC par pièce pendant les tours gratuits
                    <div className="mt-1 grid grid-cols-3 gap-1">{Object.entries(gameConfig.jackpot.coinValues).map(([coin, value]) => <label key={coin} className="text-[9px]">{coin}<input type="number" min="0" step="0.01" className="mt-0.5 h-8 w-full rounded-[7px] border border-white/10 bg-ink-900 px-1 text-[11px] text-primary" value={value} onChange={(event) => setGameConfig({ ...gameConfig, jackpot: { ...gameConfig.jackpot, coinValues: { ...gameConfig.jackpot.coinValues, [coin]: Number(event.target.value) } } })} /></label>)}</div>
                  </div>
                </div>
                <div className="mt-5 space-y-2">
                  {gameConfig.sequence.categories.map((category) => (
                    <div key={category.id} className="grid gap-2 rounded-[10px] border border-white/8 bg-ink-900/50 p-3 sm:grid-cols-[minmax(110px,1fr)_85px_110px_150px_85px] sm:items-end">
                      <div>
                        <p className="text-[13px] font-semibold text-primary">{category.label}</p>
                        <p className="mt-0.5 text-[10px] text-muted">{category.kind === 'super_combo' ? 'Bonus à déclenchement configuré' : category.kind === 'bonus' ? 'Bonus spécial' : 'Grille standard'}</p>
                      </div>
                      <label className="text-[10px] text-secondary">Occurrences
                        <input type="number" min="0" max={gameConfig.sequence.spins} className="mt-1 h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={category.count} onChange={(event) => updateCategory(category.id, { count: Number(event.target.value) })} />
                      </label>
                      <label className="text-[10px] text-secondary">Profit net USDC
                        <input type="number" min="0" step="0.01" className="mt-1 h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={category.profit ?? 0} disabled={category.profit === null} onChange={(event) => updateCategory(category.id, { profit: Number(event.target.value) })} />
                      </label>
                      <label className="text-[10px] text-secondary">Tours imposés
                        <input type="text" className="mt-1 h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={category.turns.join(', ')} placeholder="ex. 5, 12" onChange={(event) => updateCategory(category.id, { turns: event.target.value.split(',').map((turn) => Number(turn.trim())).filter((turn) => Number.isInteger(turn) && turn > 0) })} />
                      </label>
                      {category.kind === 'super_combo' ? (
                        <label className="text-[10px] text-secondary">Coût négatif
                          <input type="number" min="0" step="0.01" className="mt-1 h-9 w-full rounded-[8px] border border-white/10 bg-ink-900 px-2 text-[12px] text-primary" value={category.cost} onChange={(event) => updateCategory(category.id, { cost: Number(event.target.value) })} />
                        </label>
                      ) : <span />}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className={`text-[11px] ${gameConfig.sequence.categories.reduce((sum, category) => sum + category.count, 0) === gameConfig.sequence.spins ? 'text-muted' : 'text-negative'}`}>
                    Quotas : {gameConfig.sequence.categories.reduce((sum, category) => sum + category.count, 0)} / {gameConfig.sequence.spins} tours
                  </p>
                  <button type="button" onClick={() => void saveGameConfig()} disabled={busy || gameConfig.sequence.categories.reduce((sum, category) => sum + category.count, 0) !== gameConfig.sequence.spins} className="h-10 rounded-[9px] bg-brand px-5 text-[12px] font-semibold text-primary disabled:opacity-40">
                    Enregistrer la configuration
                  </button>
                </div>
              </section>
            )}

            {/* Tous les comptes créés dans Supabase Auth. */}
            <section className="mt-10">
              <h2 className="text-[18px] font-semibold text-primary">
                {t('account.admin.users.title', { count: users.length })}
              </h2>
              <p className="mt-1 text-[12px] text-muted">{t('account.admin.users.hint')}</p>
              <div className="mt-4 space-y-3">
                {users.length === 0 && (
                  <p className="text-[13px] text-muted">{t('account.admin.users.empty')}</p>
                )}
                {users.map((user) => (
                  <article key={user.id} className="rounded-[12px] border border-white/8 bg-ink-850 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-semibold text-primary">
                          {user.email || t('account.admin.users.noEmail')}
                        </p>
                        <p className="mt-1 text-[12px] text-secondary">
                          {t('account.admin.users.phone', { phone: user.phone || '—' })}
                        </p>
                      </div>
                      <span className="rounded-full bg-positive/15 px-3 py-1 text-[11px] font-semibold text-positive">
                        {t('account.admin.users.createdBadge')}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-muted">
                      {t('account.admin.users.signedUp', {
                        date: new Date(user.createdAt).toLocaleString(getLocaleTag()),
                      })}
                      {' · '}
                      {t('account.admin.users.lastLogin', {
                        date: user.lastSignInAt
                          ? new Date(user.lastSignInAt).toLocaleString(getLocaleTag())
                          : t('account.admin.users.never'),
                      })}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Demandes de prêt */}
            <section className="mt-10">
              <h2 className="text-[18px] font-semibold text-primary">
                {t('account.admin.applications.title', { count: applications.length })}
              </h2>

              <div className="mt-4 space-y-4">
                {applications.length === 0 && (
                  <p className="text-[13px] text-muted">{t('account.admin.applications.empty')}</p>
                )}

                {applications.map((application) => (
                  <article
                    key={application.id}
                    className="rounded-[16px] border border-white/8 bg-ink-850 p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-primary">
                        {t('account.admin.application.heading', {
                          amount: formatUsdc(application.amount),
                          months: application.months,
                          symbol: application.collateralSymbol,
                        })}
                      </h3>
                      <span className="text-[12px] text-muted">
                        {t(STATUS_LABEL[application.status] ?? application.status)}
                      </span>
                    </div>

                    <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[12px] sm:grid-cols-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">{t('account.admin.field.apr')}</dt>
                        <dd className="font-semibold text-secondary">
                          {formatPercent(application.apr)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">{t('account.admin.field.monthly')}</dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.monthly)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">
                          {t('account.admin.field.collateralRequired')}
                        </dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.collateralRequired)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">{t('account.admin.field.frozen')}</dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.frozenAmount)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">
                          {t('account.admin.field.collateralDeposited')}
                        </dt>
                        <dd className="font-semibold text-secondary">
                          {application.collateral
                            ? `${formatUsdc(application.collateral.valueUsdc)} (${formatUnits(
                                application.collateral.units,
                              )} ${application.collateral.symbol})`
                            : '—'}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">{t('account.admin.field.session')}</dt>
                        <dd className="font-semibold text-secondary">{application.sessionId}</dd>
                      </div>
                    </dl>

                    <section className="mt-4 rounded-[12px] border border-white/8 bg-white/[0.02] p-4">
                      <h4 className="text-[12px] font-semibold text-primary">{t('account.admin.applicant.title')}</h4>
                      <dl className="mt-3 grid gap-x-5 gap-y-2 text-[11px] sm:grid-cols-2">
                        <div><dt className="text-muted">{t('account.admin.applicant.name')}</dt><dd className="text-secondary">{application.applicant.fullName}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.birth')}</dt><dd className="text-secondary">{application.applicant.dateOfBirth}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.nationality')}</dt><dd className="text-secondary">{application.applicant.nationality}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.residence')}</dt><dd className="text-secondary">{application.applicant.residenceCountry}</dd></div>
                        <div className="sm:col-span-2"><dt className="text-muted">{t('account.admin.applicant.address')}</dt><dd className="text-secondary">{[application.applicant.addressLine1, application.applicant.addressLine2, application.applicant.postalCode, application.applicant.city].filter(Boolean).join(', ')}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.profession')}</dt><dd className="text-secondary">{application.applicant.profession} · {t(`loan.wizard.employment.${application.applicant.employmentStatus}`)}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.employer')}</dt><dd className="text-secondary">{application.applicant.employer || '—'}</dd></div>
                        <div><dt className="text-muted">{t('account.admin.applicant.income')}</dt><dd className="text-secondary">{new Intl.NumberFormat(getLocaleTag(), { maximumFractionDigits: 2 }).format(application.applicant.monthlyIncome)} {application.applicant.incomeCurrency}</dd></div>
                      </dl>
                    </section>

                    <section className="mt-3 rounded-[12px] border border-white/8 bg-white/[0.02] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[12px] font-semibold text-primary">{t('loan.workflow.title')}</h4>
                        <span className="text-[11px] text-muted">{Math.min(8, application.workflowStep - 1)}/8</span>
                      </div>
                      <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                        {LOAN_WORKFLOW_KEYS.map((key, index) => {
                          const stepNumber = index + 1
                          const done = application.workflowStep > stepNumber
                          const current = application.workflowStep === stepNumber
                          return <li key={key} className="flex items-center gap-2"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${done ? 'bg-positive text-ink-950' : current ? 'bg-brand text-primary' : 'bg-white/8 text-muted'}`}>{done ? '✓' : stepNumber}</span><span className={`text-[10px] ${done ? 'text-positive' : current ? 'font-semibold text-primary' : 'text-muted'}`}>{t(key)}</span></li>
                        })}
                      </ol>
                      {application.status === 'approved' && application.workflowStep >= 4 && application.workflowStep <= 6 && (
                        <div className="mt-4 border-t border-white/8 pt-3">
                          <label className="block text-[11px] text-secondary">{t('account.admin.workflow.evidence')}
                            <input className="mt-1.5 h-9 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" value={workflowNote} onChange={(event) => setWorkflowNote(event.target.value)} placeholder={t('account.admin.workflow.evidencePlaceholder')} />
                          </label>
                          <button type="button" onClick={() => completeWorkflow(application)} disabled={busy || !workflowNote.trim()} className="mt-3 h-9 rounded-[9px] bg-brand px-4 text-[12px] font-semibold text-primary disabled:opacity-50">{t('account.admin.workflow.complete', { step: application.workflowStep })}</button>
                        </div>
                      )}
                      {application.status === 'approved' && application.workflowStep === 8 && application.withdrawalRequestId && (
                        <div className="mt-4 border-t border-white/8 pt-3">
                          {application.withdrawalAddress && <p className="text-[11px] text-secondary">{t('account.admin.workflow.disbursementAddress')} · {formatUsdc(application.amount)}<code className="mt-1 block break-all rounded bg-white/[0.04] p-2 text-[10px] text-primary">{application.withdrawalAddress}</code></p>}
                          <button type="button" onClick={() => completeDisbursement(application)} disabled={busy} className="mt-3 h-9 rounded-[9px] bg-positive px-4 text-[12px] font-semibold text-ink-950 disabled:opacity-50">{t('account.admin.workflow.confirmDisbursement')}</button>
                        </div>
                      )}
                    </section>

                    {application.purpose && (
                      <p className="mt-3 text-[12px] leading-4 text-muted">
                        {t('account.admin.application.purpose', { purpose: application.purpose })}
                      </p>
                    )}

                    {application.documents.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-white/8 pt-3 text-[12px]">
                        {application.documents.map((document) => (
                          <li key={document.id} className="flex items-center justify-between gap-3">
                            <span className="text-secondary">{document.label} · {t(`loan.wizard.applicationStep.${['personal', 'employment', 'loanKyc'][document.applicationStep - 1]}`)}</span>
                            {document.file ? (
                              <button
                                type="button"
                                onClick={() => download(document.id)}
                                className="font-semibold text-brand-light transition-colors hover:text-primary"
                              >
                                {t('account.admin.action.download')}
                              </button>
                            ) : (
                              <span className="text-amber-300">
                                {t('account.admin.document.pending')}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {application.status !== 'approved' && application.status !== 'rejected' && (
                      <div className="mt-4 border-t border-white/8 pt-4">
                        <label className="block text-[11px] text-secondary" htmlFor="admin-note">
                          {t('account.admin.note.label')}
                        </label>
                        <input
                          id="admin-note"
                          className="mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder={t('account.admin.note.placeholder')}
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => decide(application, 'approved')}
                            disabled={busy}
                            className="h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            {t('account.admin.action.approve')}
                          </button>
                          <button
                            type="button"
                            onClick={() => decide(application, 'rejected')}
                            disabled={busy}
                            className="h-10 rounded-[10px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                          >
                            {t('account.admin.action.reject')}
                          </button>
                          <button
                            type="button"
                            onClick={() => askDocument(application)}
                            disabled={busy}
                            className="h-10 rounded-[10px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                          >
                            {t('account.admin.action.requestDocument')}
                          </button>
                        </div>
                        <input
                          className="mt-3 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                          value={documentLabel}
                          onChange={(e) => setDocumentLabel(e.target.value)}
                          placeholder={t('account.admin.document.placeholder')}
                        />
                        <label className="mt-3 block text-[11px] text-secondary">{t('account.admin.document.applicationStep')}
                          <select className="mt-1.5 h-9 w-full rounded-[9px] border border-white/10 bg-ink-900 px-3 text-[12px] text-primary" value={documentStep} onChange={(event) => setDocumentStep(Number(event.target.value) as 1 | 2 | 3)}>
                            {[1, 2, 3].map((value) => <option key={value} value={value}>{value}. {t(`loan.wizard.applicationStep.${['personal', 'employment', 'loanKyc'][value - 1]}`)}</option>)}
                          </select>
                        </label>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* Dépôts et retraits en attente */}
            <section className="mt-10">
              <h2 className="text-[18px] font-semibold text-primary">
                {t('account.admin.requests.title', { count: pendingRequests.length })}
              </h2>
              <ul className="mt-4 space-y-3">
                {pendingRequests.length === 0 && (
                  <li className="text-[13px] text-muted">{t('account.admin.requests.empty')}</li>
                )}
                {pendingRequests.map((request) => (
                  <li
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-white/8 bg-ink-850 p-4"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-primary">
                        {request.kind === 'deposit'
                          ? t('account.admin.request.deposit')
                          : t('account.admin.request.withdrawal')}{' '}
                        · {formatUsdc(request.amount)}
                        {request.source === 'loan' && (
                          <span className="ml-2 text-[11px] font-normal text-muted">
                            {t('account.admin.request.loanPayout')}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {t('account.admin.request.destination', {
                          address: request.address || '—',
                          session: request.sessionId,
                        })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveRequest(request.sessionId, request.id, 'approved')}
                        disabled={busy}
                        className="h-9 rounded-[10px] bg-brand px-4 text-[12px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        {t('account.admin.action.process')}
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveRequest(request.sessionId, request.id, 'rejected')}
                        disabled={busy}
                        className="h-9 rounded-[10px] border border-white/12 px-4 text-[12px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                      >
                        {t('account.admin.action.reject')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
