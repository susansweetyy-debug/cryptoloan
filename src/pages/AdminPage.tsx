import { useCallback, useEffect, useState } from 'react'
import {
  decideAdminLoan,
  downloadAdminDocument,
  fetchAdminLoans,
  requestAdminLoanDocument,
  type AdminLoanApplication,
} from '../lib/loan-api'
import { apiFetch } from '../lib/api'
import { fetchAdminUsers, type AdminUser } from '../lib/admin-users-api'
import { formatPercent, formatUsdc, formatUnits } from '../lib/format'
import { useT } from '../i18n'
import { getLocaleTag } from '../i18n/current'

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
  const [note, setNote] = useState('')
  const [documentLabel, setDocumentLabel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [loans, gameSessions, registeredUsers] = await Promise.all([
      fetchAdminLoans(adminKey),
      apiFetch<{ sessions: AdminSession[] }>('/api/admin/game/sessions', {
        headers: { 'x-admin-key': adminKey },
      }),
      fetchAdminUsers(adminKey),
    ])
    setApplications(loans.applications)
    setSessions(gameSessions.sessions)
    setUsers(registeredUsers.users)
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
      )
      setDocumentLabel('')
      await load()
      setNotice('account.admin.notice.documentRequested')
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

                    {application.purpose && (
                      <p className="mt-3 text-[12px] leading-4 text-muted">
                        {t('account.admin.application.purpose', { purpose: application.purpose })}
                      </p>
                    )}

                    {application.documents.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-white/8 pt-3 text-[12px]">
                        {application.documents.map((document) => (
                          <li key={document.id} className="flex items-center justify-between gap-3">
                            <span className="text-secondary">{document.label}</span>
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
