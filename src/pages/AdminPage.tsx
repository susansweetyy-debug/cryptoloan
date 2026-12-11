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
  submitted: 'En instruction',
  needs_documents: 'Pièces demandées',
  approved: 'Approuvée',
  rejected: 'Refusée',
}

export function AdminPage() {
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
    load().catch((e) => setError(e instanceof Error ? e.message : 'Chargement impossible.'))
  }, [adminKey, load])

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

  const decide = (application: AdminLoanApplication, decision: 'approved' | 'rejected') =>
    run(async () => {
      await decideAdminLoan(adminKey, application.id, application.sessionId, decision, note)
      setNote('')
      await load()
      setNotice(
        decision === 'approved'
          ? 'Prêt approuvé : le montant est crédité mais gelé sur le compte du client.'
          : 'Prêt refusé.',
      )
    })

  const askDocument = (application: AdminLoanApplication) =>
    run(async () => {
      await requestAdminLoanDocument(
        adminKey,
        application.id,
        application.sessionId,
        documentLabel || 'Pièce complémentaire',
      )
      setDocumentLabel('')
      await load()
      setNotice('Pièce demandée : le client en est notified.')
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
      setNotice(status === 'approved' ? 'Demande traitée.' : 'Demande refusée.')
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
          Administration
        </p>
        <h1 className="mt-3 text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
          Demandes de prêt
        </h1>

        <label className="mt-6 block text-[12px] text-secondary" htmlFor="admin-key">
          Clé d&apos;administration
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

        {error && <p className="mt-4 text-[13px] font-medium text-negative">{error}</p>}
        {notice && <p className="mt-4 text-[13px] font-medium text-positive">{notice}</p>}

        {adminKey && (
          <>
            {/* Comptes créés dans Supabase Auth, en attente d'e-mail compris. */}
            <section className="mt-10">
              <h2 className="text-[18px] font-semibold text-primary">
                Comptes inscrits ({users.length})
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Les inscriptions apparaissent ici dès leur création, même avant la confirmation de l’e-mail.
              </p>
              <div className="mt-4 space-y-3">
                {users.length === 0 && (
                  <p className="text-[13px] text-muted">Aucun compte inscrit pour le moment.</p>
                )}
                {users.map((user) => (
                  <article key={user.id} className="rounded-[12px] border border-white/8 bg-ink-850 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-semibold text-primary">{user.email || 'E-mail indisponible'}</p>
                        <p className="mt-1 text-[12px] text-secondary">Téléphone : {user.phone || '—'}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${user.emailConfirmedAt ? 'bg-positive/15 text-positive' : 'bg-amber-300/10 text-amber-200'}`}>
                        {user.emailConfirmedAt ? 'E-mail confirmé' : 'E-mail à confirmer'}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-muted">
                      Inscription : {new Date(user.createdAt).toLocaleString('fr-FR')}
                      {' · '}Dernière connexion : {user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleString('fr-FR') : 'jamais'}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Demandes de prêt */}
            <section className="mt-10">
              <h2 className="text-[18px] font-semibold text-primary">
                Demandes de prêt ({applications.length})
              </h2>

              <div className="mt-4 space-y-4">
                {applications.length === 0 && (
                  <p className="text-[13px] text-muted">Aucune demande pour le moment.</p>
                )}

                {applications.map((application) => (
                  <article
                    key={application.id}
                    className="rounded-[16px] border border-white/8 bg-ink-850 p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-primary">
                        {formatUsdc(application.amount)} sur {application.months} mois ·{' '}
                        {application.collateralSymbol}
                      </h3>
                      <span className="text-[12px] text-muted">
                        {STATUS_LABEL[application.status] ?? application.status}
                      </span>
                    </div>

                    <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[12px] sm:grid-cols-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">APR</dt>
                        <dd className="font-semibold text-secondary">
                          {formatPercent(application.apr)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">Mensualité</dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.monthly)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">Garantie exigée</dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.collateralRequired)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">Montant gelé</dt>
                        <dd className="font-semibold text-secondary">
                          {formatUsdc(application.frozenAmount)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">Garantie déposée</dt>
                        <dd className="font-semibold text-secondary">
                          {application.collateral
                            ? `${formatUsdc(application.collateral.valueUsdc)} (${formatUnits(
                                application.collateral.units,
                              )} ${application.collateral.symbol})`
                            : '—'}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted">Session</dt>
                        <dd className="font-semibold text-secondary">{application.sessionId}</dd>
                      </div>
                    </dl>

                    {application.purpose && (
                      <p className="mt-3 text-[12px] leading-4 text-muted">
                        Objet : {application.purpose}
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
                                Télécharger
                              </button>
                            ) : (
                              <span className="text-amber-300">En attente</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {application.status !== 'approved' && application.status !== 'rejected' && (
                      <div className="mt-4 border-t border-white/8 pt-4">
                        <label className="block text-[11px] text-secondary" htmlFor="admin-note">
                          Note au client (visible dans son dossier)
                        </label>
                        <input
                          id="admin-note"
                          className="mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Motif, montant exact, précisions…"
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => decide(application, 'approved')}
                            disabled={busy}
                            className="h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            Approuver
                          </button>
                          <button
                            type="button"
                            onClick={() => decide(application, 'rejected')}
                            disabled={busy}
                            className="h-10 rounded-[10px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                          >
                            Refuser
                          </button>
                          <button
                            type="button"
                            onClick={() => askDocument(application)}
                            disabled={busy}
                            className="h-10 rounded-[10px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                          >
                            Demander une pièce
                          </button>
                        </div>
                        <input
                          className="mt-3 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                          value={documentLabel}
                          onChange={(e) => setDocumentLabel(e.target.value)}
                          placeholder="Nom de la pièce demandée (ex. justificatif de domicile)"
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
                Dépôts et retraits en attente ({pendingRequests.length})
              </h2>
              <ul className="mt-4 space-y-3">
                {pendingRequests.length === 0 && (
                  <li className="text-[13px] text-muted">Aucune demande en attente.</li>
                )}
                {pendingRequests.map((request) => (
                  <li
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-white/8 bg-ink-850 p-4"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-primary">
                        {request.kind === 'deposit' ? 'Dépôt' : 'Retrait'} ·{' '}
                        {formatUsdc(request.amount)}
                        {request.source === 'loan' && (
                          <span className="ml-2 text-[11px] font-normal text-muted">
                            (décaissement de prêt)
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Destination : {request.address || '—'} · session {request.sessionId}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveRequest(request.sessionId, request.id, 'approved')}
                        disabled={busy}
                        className="h-9 rounded-[10px] bg-brand px-4 text-[12px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        Traiter
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveRequest(request.sessionId, request.id, 'rejected')}
                        disabled={busy}
                        className="h-9 rounded-[10px] border border-white/12 px-4 text-[12px] font-semibold text-secondary transition-colors hover:text-primary disabled:opacity-40"
                      >
                        Refuser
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
