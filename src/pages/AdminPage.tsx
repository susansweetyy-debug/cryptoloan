import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  decideAdminLoan,
  creditAdminLoanToBalance,
  completeAdminLoanStep,
  downloadAdminDocument,
  fetchAdminLoans,
  requestAdminLoanDocument,
  resolveAdminLoanRepayment,
  resolveAdminLoanCollateral,
  LOAN_WORKFLOW_KEYS,
  type AdminLoanApplication,
} from '../lib/loan-api'
import { fetchAdminPlatformStatus, fetchAdminUsers, fetchAdminSettings, saveAdminSettings, rotateAdminAccessKey, fetchAdminWalletRequests, fetchAdminWalletTransactions, decideAdminWalletRequest, type AdminPlatformStatus, type AdminUser, type AdminWalletRequest, type AdminWalletTransaction } from '../lib/admin-users-api'
import { emptyPlatformSettings, type PlatformSettings, type ContactMethod, type PaymentMethod } from '../lib/platform-settings'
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

const STATUS_LABEL: Record<string, string> = {
  submitted: 'account.admin.status.submitted',
  needs_documents: 'account.admin.status.needsDocuments',
  approved: 'account.admin.status.approved',
  rejected: 'account.admin.status.rejected',
}

type AdminSection = 'dashboard' | 'users' | 'applications' | 'kyc' | 'payments' | 'transactions' | 'deposits' | 'withdrawals' | 'platform' | 'security' | 'contacts'
const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'users', label: 'Users', icon: 'users' },
  { id: 'applications', label: 'Applications', icon: 'dashboard' },
  { id: 'kyc', label: 'KYC Verification', icon: 'shield' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'transactions', label: 'Transactions', icon: 'transactions' },
  { id: 'deposits', label: 'Deposits', icon: 'deposits' },
  { id: 'withdrawals', label: 'Withdrawals', icon: 'withdrawals' },
  { id: 'platform', label: 'Platform', icon: 'platform' },
  { id: 'security', label: 'Security', icon: 'security' },
  { id: 'contacts', label: 'Contacts', icon: 'contacts' },
]

function AdminIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm11 10v-2a4 4 0 0 0-3-3.87m-1-12a4 4 0 0 1 0 7.75',
    shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-3-11 2 2 4-4',
    payments: 'M3 5h18v14H3zM3 9h18m-13 6h4',
    transactions: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5',
    deposits: 'M12 16V4m-5 5 5-5 5 5M4 20h16',
    withdrawals: 'M12 8v12m-5-5 5 5 5-5M4 4h16',
    platform: 'M4 5h16v14H4zM8 9h3v3H8zM14 9h3M14 13h3M8 16h9',
    security: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-3-10V9a3 3 0 0 1 6 0v3m-7 0h8v5H8z',
    contacts: 'M4 5h16v14H4zM4 7l8 6 8-6',
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-[17px] w-[17px] shrink-0"><path d={paths[name] ?? paths.dashboard} /></svg>
}

export function AdminPage() {
  const t = useT()
  const [adminInput, setAdminInput] = useState('')
  const [adminKey, setAdminKey] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [section, setSection] = useState<AdminSection>('dashboard')
  const [applications, setApplications] = useState<AdminLoanApplication[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [platform, setPlatform] = useState<AdminPlatformStatus | null>(null)
  const [settings, setSettings] = useState<PlatformSettings>(emptyPlatformSettings)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [newAdminKey, setNewAdminKey] = useState('')
  const [note, setNote] = useState('')
  const [verifiedCollateralValues, setVerifiedCollateralValues] = useState<Record<string, string>>({})
  const [walletRequests, setWalletRequests] = useState<AdminWalletRequest[]>([])
  const [walletTransactions, setWalletTransactions] = useState<AdminWalletTransaction[]>([])
  const [documentLabel, setDocumentLabel] = useState('')
  const [documentStep, setDocumentStep] = useState<1 | 2 | 3>(3)
  const [workflowNote, setWorkflowNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (key = adminKey) => {
    const [loans, registeredUsers, platformStatus, adminSettings, financialRequests, ledger] = await Promise.all([fetchAdminLoans(key), fetchAdminUsers(key), fetchAdminPlatformStatus(key), fetchAdminSettings(key).catch(() => null), fetchAdminWalletRequests(key), fetchAdminWalletTransactions(key)])
    setApplications(loans.applications)
    setUsers(registeredUsers.users)
    setPlatform(platformStatus)
    if (adminSettings) setSettings(adminSettings)
    setWalletRequests(financialRequests.requests)
    setWalletTransactions(ledger.transactions)
  }, [adminKey])

  useEffect(() => {
    if (!authenticated) return
    const timer = window.setInterval(() => {
      load().catch((e) => setError(e instanceof Error ? e.message : 'account.admin.error.load'))
    }, 30_000)
    return () => window.clearInterval(timer)
  }, [authenticated, load])

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const key = adminInput.trim()
    if (!key) return
    setBusy(true); setError(null)
    try {
      await load(key)
      setAdminKey(key)
      setAuthenticated(true)
      setAdminInput('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'account.admin.error.load')
    } finally { setBusy(false) }
  }

  const signOut = () => {
    setAuthenticated(false); setAdminKey(''); setAdminInput(''); setApplications([]); setUsers([]); setPlatform(null); setSettings(emptyPlatformSettings); setWalletRequests([]); setWalletTransactions([]); setError(null); setNotice(null); setSection('dashboard')
  }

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

  const creditLoan = (application: AdminLoanApplication) => run(async () => {
    await creditAdminLoanToBalance(adminKey, application.id)
    await load()
    setNotice('admin.wallet.loanCredited')
  })

  const decideWallet = (request: AdminWalletRequest, decision: 'approved' | 'rejected') => run(async () => {
    await decideAdminWalletRequest(adminKey, request.id, decision, note)
    setNote('')
    await load()
    setNotice(decision === 'approved' ? 'admin.wallet.requestApproved' : 'admin.wallet.requestRejected')
  })

  const resolveRepayment = (application: AdminLoanApplication, decision: 'confirmed' | 'rejected') =>
    run(async () => {
      await resolveAdminLoanRepayment(adminKey, application.id, decision, note)
      setNote('')
      await load()
      setNotice(decision === 'confirmed' ? 'account.admin.repayment.confirmed' : 'account.admin.repayment.rejected')
    })

  const resolveCollateral = (application: AdminLoanApplication, decision: 'confirmed' | 'rejected') =>
    run(async () => {
      await resolveAdminLoanCollateral(adminKey, application.id, decision, note, Number(verifiedCollateralValues[application.id]))
      setNote('')
      await load()
      setNotice(decision === 'confirmed' ? 'account.admin.collateral.confirmed' : 'account.admin.collateral.rejected')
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

  const pendingKyc = applications.filter((app) => app.status === 'submitted' || app.status === 'needs_documents')
  const pendingWithdrawals = walletRequests.filter((request) => request.kind === 'withdrawal' && request.status === 'pending')
  const pendingDeposits = walletRequests.filter((request) => request.kind === 'deposit' && request.status === 'pending')
  const pendingPayments = applications.filter((app) => app.repaymentStatus === 'pending_review' || app.collateralEvidence?.status === 'pending_review')
  const sectionApplications = applications.filter((app) => {
    if (section === 'applications') return true
    if (section === 'kyc') return app.status === 'submitted' || app.status === 'needs_documents'
    if (section === 'payments') return false
    if (section === 'deposits' || section === 'withdrawals') return false
    return false
  })
  const updateContact = (id: string, patch: Partial<ContactMethod>) => setSettings(current => ({ ...current, contacts: current.contacts.map(item => item.id === id ? { ...item, ...patch } : item) }))
  const updatePayment = (group: 'depositMethods' | 'payoutMethods', id: string, patch: Partial<PaymentMethod>) => setSettings(current => ({ ...current, [group]: current[group].map(item => item.id === id ? { ...item, ...patch } : item) }))
  const persistSettings = () => run(async () => { setSettings(await saveAdminSettings(adminKey, settings)); setNotice('admin.settings.saved') })
  const addContact = () => setSettings(current => ({ ...current, contacts: [...current.contacts, { id: crypto.randomUUID(), type: 'email', label: '', value: '', active: false }] }))
  const addPayment = (group: 'depositMethods' | 'payoutMethods') => setSettings(current => ({ ...current, [group]: [...current[group], { id: crypto.randomUUID(), type: 'crypto', name: '', details: '', active: false }] }))
  const rotateKey = () => run(async () => { if (newAdminKey.length < 16) throw new Error('admin.security.keyTooShort'); await rotateAdminAccessKey(adminKey, newAdminKey); setNewAdminKey(''); signOut() })
  const sectionTitle = t(`admin.nav.${section}`)

  if (!authenticated) return (
    <main className="flex min-h-screen items-center justify-center bg-[#070810] px-4 py-12 text-white">
      <section className="w-full max-w-[420px] rounded-[22px] border border-white/10 bg-[#101019] p-7 shadow-2xl sm:p-9">
        <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-violet-600/20 text-violet-300"><AdminIcon name="dashboard" /></span><div><p className="text-[11px] font-semibold uppercase tracking-[.18em] text-violet-300">Cryptoloan</p><h1 className="text-[17px] font-semibold">{t('admin.panel.title')}</h1></div></div>
        <div className="mt-8"><h2 className="text-[24px] font-semibold tracking-tight">{t('admin.login.title')}</h2><p className="mt-2 text-[13px] leading-5 text-white/55">{t('admin.login.subtitle')}</p></div>
        <form className="mt-7 space-y-4" onSubmit={signIn}>
          <label className="block text-[12px] font-medium text-white/70" htmlFor="admin-login-key">{t('admin.login.key')}</label>
          <input id="admin-login-key" type="password" required autoComplete="current-password" value={adminInput} onChange={e => setAdminInput(e.target.value)} className="-mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-black/25 px-3 text-[14px] text-white outline-none transition focus:border-violet-400" placeholder={t('admin.login.placeholder')} />
          {error && <p role="alert" className="text-[12px] text-rose-400">{error}</p>}
          <button type="submit" disabled={busy || !adminInput.trim()} className="flex h-11 w-full items-center justify-center rounded-[10px] bg-violet-600 text-[13px] font-semibold transition hover:bg-violet-500 disabled:opacity-50">{busy ? t('admin.login.loading') : t('admin.login.submit')}</button>
        </form>
        <p className="mt-6 border-t border-white/8 pt-4 text-[11px] text-white/40">{t('admin.login.secureNote')}</p>
      </section>
    </main>
  )

  return (
    <div className="min-h-screen bg-[#090910] text-white md:flex">
      <aside className="border-b border-white/8 bg-[#0b0b12] md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-[248px] md:flex-col md:border-r md:border-b-0">
        <div className="flex h-[70px] items-center gap-3 border-b border-white/8 px-5"><span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-violet-600/20 text-violet-300"><AdminIcon name="dashboard" /></span><div><p className="text-[13px] font-semibold">{t('admin.panel.title')}</p><p className="text-[10px] text-white/40">{t('admin.panel.subtitle')}</p></div></div>
        <nav aria-label={t('admin.nav.label')} className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-y-auto">
          {NAV_ITEMS.map((item) => <button key={item.id} type="button" onClick={() => setSection(item.id)} className={`flex shrink-0 items-center gap-3 rounded-[9px] px-3 py-2.5 text-left text-[12px] transition md:w-full ${section === item.id ? 'bg-violet-500/15 font-semibold text-violet-300' : 'text-white/60 hover:bg-white/[0.04] hover:text-white'}`}>
            <AdminIcon name={item.icon} /><span className="whitespace-nowrap">{t(`admin.nav.${item.id}`)}</span>
            {item.id === 'applications' && applications.filter(app => app.status === 'submitted').length > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">{applications.filter(app => app.status === 'submitted').length}</span>}
            {item.id === 'kyc' && pendingKyc.length > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">{pendingKyc.length}</span>}
            {item.id === 'payments' && pendingPayments.length > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">{pendingPayments.length}</span>}
            {item.id === 'withdrawals' && pendingWithdrawals.length > 0 && <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] text-white">{pendingWithdrawals.length}</span>}
            {item.id === 'deposits' && pendingDeposits.length > 0 && <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] text-white">{pendingDeposits.length}</span>}
          </button>)}
        </nav>
        <div className="hidden border-t border-white/8 p-4 text-[10px] text-white/35 md:block">{t('admin.panel.footer')}</div>
      </aside>

      <div className="min-w-0 flex-1 md:ml-[248px]">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-white/8 bg-[#090910]/95 px-4 backdrop-blur sm:px-7">
          <div><p className="text-[10px] uppercase tracking-[.16em] text-white/35">{t('admin.panel.breadcrumb')}</p><h1 className="mt-0.5 text-[16px] font-semibold">{t(`admin.nav.${section}`)}</h1></div>
          <div className="flex items-center gap-3"><span className="hidden text-[11px] text-white/45 sm:inline">{t('admin.panel.signedIn')}</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/15 text-[11px] font-semibold text-violet-300">A</span><button type="button" onClick={signOut} className="rounded-[8px] border border-white/10 px-3 py-2 text-[11px] font-medium text-white/70 hover:bg-white/5">{t('admin.panel.logout')}</button></div>
        </header>

        <main className="px-4 py-6 pb-16 sm:px-7 sm:py-8">
          {error && <p role="alert" className="mb-4 rounded-[10px] border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-[12px] text-rose-300">{error}</p>}
          {notice && <p className="mb-4 rounded-[10px] border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-[12px] text-emerald-300">{t(notice)}</p>}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[.16em] text-violet-300">{t('admin.panel.overview')}</p><p className="mt-1 text-[12px] text-white/45">{t('admin.panel.liveData')}</p></div><button type="button" onClick={() => load().catch(e => setError(e instanceof Error ? e.message : 'account.admin.error.load'))} disabled={busy} className="rounded-[8px] border border-white/10 px-3 py-2 text-[11px] text-white/65 hover:bg-white/[0.04] disabled:opacity-50">{busy ? t('admin.panel.refreshing') : t('admin.panel.refresh')}</button></div>

          {section === 'dashboard' && <section>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label={t('admin.stats.users')} value={users.length.toLocaleString(getLocaleTag())} icon="users" />
              <StatCard label={t('admin.stats.applications')} value={applications.length.toLocaleString(getLocaleTag())} icon="dashboard" />
              <StatCard label={t('admin.stats.kyc')} value={pendingKyc.length.toLocaleString(getLocaleTag())} icon="shield" alert={pendingKyc.length > 0} />
              <StatCard label={t('admin.stats.payments')} value={pendingPayments.length.toLocaleString(getLocaleTag())} icon="payments" alert={pendingPayments.length > 0} />
            </div>
            <div className="mt-5 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
              <section className="rounded-[14px] border border-white/8 bg-[#101019] p-5"><div className="flex items-center justify-between"><h2 className="text-[14px] font-semibold">{t('admin.dashboard.recent')}</h2><button onClick={() => setSection('kyc')} className="text-[11px] font-semibold text-violet-300">{t('admin.dashboard.viewKyc')}</button></div>
                {applications.slice(0, 5).map(app => <button key={app.id} onClick={() => setSection(app.status === 'submitted' || app.status === 'needs_documents' ? 'kyc' : 'transactions')} className="mt-4 flex w-full items-center justify-between gap-3 border-t border-white/6 pt-3 text-left"><span><span className="block text-[12px] font-medium">{app.applicant.fullName}</span><span className="mt-1 block text-[10px] text-white/40">{app.id} · {new Date(app.createdAt).toLocaleDateString(getLocaleTag())}</span></span><span className="text-[12px] font-semibold text-white/75">{formatUsdc(app.amount)}</span></button>)}
                {applications.length === 0 && <p className="mt-4 text-[12px] text-white/40">{t('account.admin.applications.empty')}</p>}
              </section>
              <section className="rounded-[14px] border border-white/8 bg-[#101019] p-5"><h2 className="text-[14px] font-semibold">{t('admin.dashboard.operations')}</h2><div className="mt-3 space-y-2">
                <QuickAction title={t('admin.nav.applications')} count={applications.filter(app => app.status === 'submitted').length} onClick={() => setSection('applications')} />
                <QuickAction title={t('admin.nav.kyc')} count={pendingKyc.length} onClick={() => setSection('kyc')} />
                <QuickAction title={t('admin.nav.payments')} count={pendingPayments.length} onClick={() => setSection('payments')} />
                <QuickAction title={t('admin.nav.deposits')} count={pendingDeposits.length} onClick={() => setSection('deposits')} />
                <QuickAction title={t('admin.nav.withdrawals')} count={pendingWithdrawals.length} onClick={() => setSection('withdrawals')} />
              </div></section>
            </div>
          </section>}

            {/* Tous les comptes créés dans Supabase Auth. */}
            <section className={section === 'users' ? 'mt-1' : 'hidden'}>
              <h2 className="text-[18px] font-semibold text-primary">
                {t('account.admin.users.title', { count: users.length })}
              </h2>
              <p className="mt-1 text-[12px] text-muted">{t('account.admin.users.hint')}</p>
              <div className="mt-4 space-y-3">
                {users.length === 0 && (
                  <p className="text-[13px] text-muted">{t('account.admin.users.empty')}</p>
                )}
                {users.map((user) => (
                  <button type="button" onClick={() => setSelectedUser(user)} key={user.id} className="block w-full rounded-[12px] border border-white/8 bg-ink-850 p-4 text-left hover:border-violet-400/40">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        {user.email ? <span className="text-[14px] font-semibold text-primary">{user.email}</span> : <span className="text-[14px] font-semibold text-primary">{t('account.admin.users.noEmail')}</span>}
                        <p className="mt-1 text-[12px] text-secondary">
                          {t('account.admin.users.phone', { phone: user.phone || '—' })}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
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
                  </button>
                ))}
              </div>
            </section>

            {selectedUser && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedUser(null)}><section className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#11111b] p-6" onClick={event => event.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{selectedUser.firstName} {selectedUser.lastName}</h2><button onClick={() => setSelectedUser(null)} aria-label="Close" className="rounded border border-white/15 px-3 py-1">×</button></div><dl className="mt-5 grid gap-3 text-sm"><div><dt className="text-white/45">User ID</dt><dd className="break-all">{selectedUser.id}</dd></div><div><dt className="text-white/45">Email</dt><dd>{selectedUser.email || '—'}</dd></div><div><dt className="text-white/45">Phone</dt><dd>{selectedUser.phone || '—'}</dd></div><div><dt className="text-white/45">Created</dt><dd>{new Date(selectedUser.createdAt).toLocaleString(getLocaleTag())}</dd></div><div><dt className="text-white/45">Last sign in</dt><dd>{selectedUser.lastSignInAt ? new Date(selectedUser.lastSignInAt).toLocaleString(getLocaleTag()) : '—'}</dd></div></dl><h3 className="mt-5 border-t border-white/10 pt-4 text-sm font-semibold">{t('admin.nav.applications')}</h3>{applications.filter(app => app.accountId === selectedUser.id).map(app => <p key={app.id} className="mt-2 flex justify-between gap-3 text-xs"><span>{formatUsdc(app.amount)} · {t(STATUS_LABEL[app.status])}</span><span className="text-white/45">{new Date(app.createdAt).toLocaleDateString(getLocaleTag())}</span></p>)}{!applications.some(app => app.accountId === selectedUser.id) && <p className="mt-2 text-xs text-white/45">{t('account.admin.applications.empty')}</p>}</section></div>}

            {/* Demandes de prêt */}
            <section className={['applications', 'kyc'].includes(section) ? 'mt-1' : 'hidden'}>
              <h2 className="text-[18px] font-semibold text-primary">
                {t('admin.section.records', { section: sectionTitle, count: sectionApplications.length })}
              </h2>

              <div className="mt-4 space-y-4">
                {sectionApplications.length === 0 && (
                  <p className="text-[13px] text-muted">{t('account.admin.applications.empty')}</p>
                )}

                {sectionApplications.map((application) => (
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
                      {application.status === 'approved' && application.workflowStep >= 8 && !application.fundedAt && application.accountId && (
                        <div className="mt-4 border-t border-white/8 pt-3">
                          <p className="text-[12px] text-secondary">{t('admin.wallet.creditLoanInfo', { amount: formatUsdc(application.amount) })}</p>
                          <button type="button" onClick={() => creditLoan(application)} disabled={busy} className="mt-3 h-9 rounded-[9px] bg-positive px-4 text-[12px] font-semibold text-ink-950 disabled:opacity-50">{t('admin.wallet.creditLoan')}</button>
                        </div>
                      )}
                    </section>

                    {application.purpose && (
                      <p className="mt-3 text-[12px] leading-4 text-muted">
                        {t('account.admin.application.purpose', { purpose: application.purpose })}
                      </p>
                    )}

                    {application.repaymentStatus === 'pending_review' && (
                      <section className="mt-4 rounded-[12px] border border-amber-300/25 bg-amber-300/[0.04] p-4">
                        <h4 className="text-[13px] font-semibold text-primary">{t('account.admin.repayment.title')}</h4>
                        <p className="mt-2 text-[12px] text-secondary">{t('account.admin.repayment.amount')}: {formatUsdc(application.amountDue)}</p>
                        <p className="mt-1 break-all text-[12px] text-secondary">{t('account.admin.repayment.reference')}: {application.repaymentReference}</p>
                        {application.repaymentNote && <p className="mt-1 text-[12px] text-secondary">{application.repaymentNote}</p>}
                        <input className="mt-3 h-9 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" value={note} onChange={e => setNote(e.target.value)} placeholder={t('account.admin.repayment.note')} />
                        <div className="mt-3 flex gap-2"><button type="button" disabled={busy} onClick={() => resolveRepayment(application, 'confirmed')} className="h-9 rounded-[9px] bg-positive px-4 text-[12px] font-semibold text-ink-950 disabled:opacity-50">{t('account.admin.repayment.confirm')}</button><button type="button" disabled={busy} onClick={() => resolveRepayment(application, 'rejected')} className="h-9 rounded-[9px] border border-negative/30 px-4 text-[12px] font-semibold text-negative disabled:opacity-50">{t('account.admin.repayment.reject')}</button></div>
                      </section>
                    )}

                    {application.collateralEvidence?.status === 'pending_review' && (
                      <section className="mt-4 rounded-[12px] border border-amber-300/25 bg-amber-300/[0.04] p-4">
                        <h4 className="text-[13px] font-semibold text-primary">{t('account.admin.collateral.title')}</h4>
                        <p className="mt-2 text-[12px] text-secondary">{t('account.admin.collateral.units')}: {formatUnits(application.collateralEvidence.units)} {application.collateralSymbol}</p>
                        <p className="mt-1 text-[12px] text-secondary">{t('account.admin.collateral.network')}: {application.collateralEvidence.network}</p>
                        <p className="mt-1 break-all text-[12px] text-secondary">{t('account.admin.collateral.reference')}: {application.collateralEvidence.reference}</p>
                        <label className="mt-3 block text-[11px] text-secondary">{t('account.admin.collateral.verifiedValue')}<input type="number" min="0" step="0.01" value={verifiedCollateralValues[application.id] ?? ''} onChange={e => setVerifiedCollateralValues(values => ({ ...values, [application.id]: e.target.value }))} className="mt-1 h-9 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" placeholder={formatUsdc(application.collateralRequired)} /></label>
                        <input className="mt-3 h-9 w-full rounded-[9px] border border-white/10 bg-white/[0.03] px-3 text-[12px] text-primary" value={note} onChange={e => setNote(e.target.value)} placeholder={t('account.admin.collateral.note')} />
                        <div className="mt-3 flex gap-2"><button type="button" disabled={busy || !(Number(verifiedCollateralValues[application.id]) >= application.collateralRequired)} onClick={() => resolveCollateral(application, 'confirmed')} className="h-9 rounded-[9px] bg-positive px-4 text-[12px] font-semibold text-ink-950 disabled:opacity-50">{t('account.admin.collateral.confirm')}</button><button type="button" disabled={busy} onClick={() => resolveCollateral(application, 'rejected')} className="h-9 rounded-[9px] border border-negative/30 px-4 text-[12px] font-semibold text-negative disabled:opacity-50">{t('account.admin.collateral.reject')}</button></div>
                      </section>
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

            {(section === 'deposits' || section === 'withdrawals') && <section className="mt-1"><h2 className="text-[18px] font-semibold">{t('admin.section.records', { section: sectionTitle, count: walletRequests.filter(request => request.kind === (section === 'deposits' ? 'deposit' : 'withdrawal')).length })}</h2><p className="mt-1 text-[12px] text-muted">{t('admin.wallet.queueHint')}</p><div className="mt-4 space-y-3">{walletRequests.filter(request => request.kind === (section === 'deposits' ? 'deposit' : 'withdrawal')).map(request => <WalletRequestCard key={request.id} request={request} user={users.find(user => user.id === request.account_id)} note={note} onNote={setNote} onDecision={decision => decideWallet(request, decision)} busy={busy} labels={{pending: t('admin.wallet.status.pending'), approved: t('admin.wallet.status.approved'), rejected: t('admin.wallet.status.rejected'), approve: t('admin.wallet.approve'), reject: t('admin.wallet.reject')}} />)}{walletRequests.filter(request => request.kind === (section === 'deposits' ? 'deposit' : 'withdrawal')).length === 0 && <p className="text-sm text-muted">{t('admin.wallet.empty')}</p>}</div></section>}

            <section className={section === 'transactions' ? 'mt-1 rounded-[14px] border border-white/8 bg-[#101019] p-5' : 'hidden'}>
              <h2 className="text-[15px] font-semibold">{t('admin.transactions.title')}</h2>
              <p className="mt-1 text-[11px] text-white/45">{t('admin.transactions.hint')}</p>
              <ol className="mt-5 space-y-3">{walletTransactions.map(tx => <li key={tx.id} className="flex flex-wrap gap-3 border-t border-white/6 pt-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-400"/><div className="min-w-0 flex-1"><p className="text-[12px] text-white/80">{t(`admin.wallet.transaction.${tx.kind}`)} · {formatUsdc(tx.amount)}</p><p className="mt-1 break-all text-[10px] text-white/40">{users.find(user => user.id === tx.account_id)?.email ?? tx.account_id} · {tx.reference || tx.application_id || '—'}{tx.dueApplied > 0 ? ` · ${t('admin.wallet.appliedToDue')}: ${formatUsdc(tx.dueApplied)}` : ''}</p></div><time className="shrink-0 text-[10px] text-white/40">{new Date(tx.created_at).toLocaleString(getLocaleTag())}</time></li>)}</ol>
              {walletTransactions.length === 0 && <p className="mt-4 text-[12px] text-white/40">{t('admin.transactions.empty')}</p>}
            </section>

            <section className={section === 'payments' ? 'mt-1 max-w-[1050px]' : 'hidden'}>
              <h2 className="text-[15px] font-semibold">{t('admin.payments.title')}</h2><p className="mt-1 text-[12px] text-white/45">{t('admin.payments.hint')}</p>
              {(['depositMethods', 'payoutMethods'] as const).map(group => <div key={group} className="mt-5 rounded-[14px] border border-white/8 bg-[#101019] p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{t(group === 'depositMethods' ? 'admin.payments.deposit' : 'admin.payments.payout')}</h3><button onClick={() => addPayment(group)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">{t('admin.settings.add')}</button></div><div className="mt-4 space-y-3">{settings[group].map(method => <div key={method.id} className="grid gap-2 rounded-xl border border-white/8 p-3 md:grid-cols-[140px_1fr_2fr_auto_auto]"><select value={method.type} onChange={e => updatePayment(group, method.id, { type: e.target.value as PaymentMethod['type'] })} className="rounded bg-white/5 px-2 py-2 text-sm"><option value="crypto">Crypto</option><option value="mobile">Mobile money</option><option value="bank">Bank</option></select><input value={method.name} onChange={e => updatePayment(group, method.id, { name: e.target.value })} placeholder={t('admin.settings.methodName')} className="rounded bg-white/5 px-3 py-2 text-sm"/><input value={method.details} onChange={e => updatePayment(group, method.id, { details: e.target.value })} placeholder={t('admin.settings.methodDetails')} className="rounded bg-white/5 px-3 py-2 text-sm"/><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={method.active} onChange={e => updatePayment(group, method.id, { active: e.target.checked })}/>{t('admin.settings.active')}</label><button onClick={() => setSettings(current => ({ ...current, [group]: current[group].filter(item => item.id !== method.id) }))} className="text-rose-300">{t('admin.settings.remove')}</button></div>)}</div></div>)}
              <button disabled={busy} onClick={persistSettings} className="mt-4 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold disabled:opacity-50">{t('admin.settings.save')}</button>
            </section>

            <section className={section === 'contacts' ? 'mt-1 max-w-[900px]' : 'hidden'}>
              <h2 className="text-[15px] font-semibold">{t('admin.contacts.title', { count: settings.contacts.length })}</h2><p className="mt-1 text-[12px] text-white/45">{t('admin.contacts.hint')}</p>
              <div className="mt-5 space-y-3">{settings.contacts.map(contact => <div key={contact.id} className="grid gap-2 rounded-xl border border-white/8 bg-[#101019] p-4 sm:grid-cols-[130px_1fr_2fr_auto_auto]"><select value={contact.type} onChange={e => updateContact(contact.id, { type: e.target.value as ContactMethod['type'] })} className="rounded bg-white/5 px-2 py-2 text-sm"><option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="telegram">Telegram</option><option value="signal">Signal</option></select><input value={contact.label} onChange={e => updateContact(contact.id, { label: e.target.value })} placeholder={t('admin.settings.contactLabel')} className="rounded bg-white/5 px-3 py-2 text-sm"/><input value={contact.value} onChange={e => updateContact(contact.id, { value: e.target.value })} placeholder={t('admin.settings.contactValue')} className="rounded bg-white/5 px-3 py-2 text-sm"/><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={contact.active} onChange={e => updateContact(contact.id, { active: e.target.checked })}/>{t('admin.settings.visible')}</label><button onClick={() => setSettings(current => ({ ...current, contacts: current.contacts.filter(item => item.id !== contact.id) }))} className="text-rose-300">{t('admin.settings.remove')}</button></div>)}</div>
              <div className="mt-4 flex gap-2"><button onClick={addContact} className="rounded-lg border border-white/10 px-4 py-2 text-sm">{t('admin.settings.add')}</button><button disabled={busy} onClick={persistSettings} className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold disabled:opacity-50">{t('admin.settings.save')}</button></div>
            </section>

            <section className={section === 'platform' ? 'mt-1 max-w-[900px]' : 'hidden'}>
              <h2 className="text-[15px] font-semibold">{t('admin.platform.title')}</h2><p className="mt-1 text-[12px] text-white/45">{t('admin.platform.hint')}</p>
              <div className="mt-5 grid gap-3 rounded-[14px] border border-white/8 bg-[#101019] p-5 sm:grid-cols-2">{(['name', 'tagline', 'heroTitle', 'heroDescription'] as const).map(field => <label key={field} className="text-xs text-white/60">{t(`admin.platform.field.${field}`)}<input value={settings.details[field]} onChange={e => setSettings(current => ({ ...current, details: { ...current.details, [field]: e.target.value } }))} className="mt-1 block w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white"/></label>)}<button disabled={busy} onClick={persistSettings} className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold disabled:opacity-50">{t('admin.settings.save')}</button></div>
              <h3 className="mt-6 font-semibold">{t('admin.platform.statusTitle')}</h3><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <StatusCard label={t('admin.platform.api')} value={platform?.api === 'ok' ? t('admin.platform.operational') : t('admin.platform.unknown')} good={platform?.api === 'ok'} />
                <StatusCard label={t('admin.platform.database')} value={platform?.payoutStorage === 'ok' ? t('admin.platform.operational') : t('admin.platform.unavailable')} good={platform?.payoutStorage === 'ok'} />
                <StatusCard label={t('admin.platform.environment')} value={platform?.environment ?? '—'} good={platform?.environment === 'production'} />
                <StatusCard label={t('admin.platform.allowedOrigins')} value={String(platform?.allowedOriginCount ?? '—')} good={Boolean(platform?.allowedOriginCount)} />
                <StatusCard label={t('admin.platform.lastChecked')} value={platform?.checkedAt ? new Date(platform.checkedAt).toLocaleString(getLocaleTag()) : '—'} good={Boolean(platform?.checkedAt)} />
              </div>
            </section>

            <section className={section === 'security' ? 'mt-1 max-w-[900px]' : 'hidden'}>
              <h2 className="text-[15px] font-semibold">{t('admin.security.title')}</h2>
              <p className="mt-1 text-[12px] text-white/45">{t('admin.security.hint')}</p>
              <div className="mt-5 space-y-3">
                <article className="rounded-[12px] border border-white/8 bg-[#101019] p-4"><p className="text-[12px] font-semibold text-white/85">{t('admin.security.accessTitle')}</p><p className="mt-2 text-[12px] leading-5 text-white/50">{t('admin.security.accessBody')}</p><form className="mt-4 flex flex-wrap gap-2" onSubmit={event => { event.preventDefault(); void rotateKey() }}><input type="password" minLength={16} autoComplete="new-password" value={newAdminKey} onChange={e => setNewAdminKey(e.target.value)} placeholder={t('admin.security.newKey')} className="min-w-[260px] flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"/><button disabled={busy || newAdminKey.length < 16} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">{t('admin.security.rotate')}</button></form></article>
                <article className="rounded-[12px] border border-white/8 bg-[#101019] p-4"><p className="text-[12px] font-semibold text-white/85">{t('admin.security.dataTitle')}</p><p className="mt-2 text-[12px] leading-5 text-white/50">{t('admin.security.dataBody')}</p></article>
              </div>
            </section>
        </main>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, alert = false }: { label: string; value: string; icon: string; alert?: boolean }) {
  return <article className="rounded-[13px] border border-white/8 bg-[#101019] p-4"><div className="flex items-center justify-between"><span className="text-[11px] text-white/45">{label}</span><span className={alert ? 'text-rose-300' : 'text-violet-300'}><AdminIcon name={icon} /></span></div><p className="mt-3 text-[24px] font-semibold tracking-tight">{value}</p></article>
}

function QuickAction({ title, count, onClick }: { title: string; count: number; onClick: () => void }) {
  return <button onClick={onClick} className="flex w-full items-center justify-between rounded-[9px] border border-white/7 bg-white/[0.02] px-3 py-3 text-left text-[12px] text-white/70 hover:bg-white/[0.05]"><span>{title}</span><span className={`rounded-full px-2 py-0.5 text-[10px] ${count ? 'bg-rose-500 text-white' : 'bg-white/8 text-white/45'}`}>{count}</span></button>
}

function StatusCard({ label, value, good }: { label: string; value: string; good: boolean }) {
  return <article className="rounded-[12px] border border-white/8 bg-[#101019] p-4"><p className="text-[11px] text-white/45">{label}</p><p className={`mt-2 flex items-center gap-2 text-[13px] font-semibold ${good ? 'text-emerald-300' : 'text-amber-300'}`}><span className={`h-2 w-2 rounded-full ${good ? 'bg-emerald-400' : 'bg-amber-400'}`} />{value}</p></article>
}

function WalletRequestCard({ request, user, note, onNote, onDecision, busy, labels }: {
  request: AdminWalletRequest
  user?: AdminUser
  note: string
  onNote: (value: string) => void
  onDecision: (decision: 'approved' | 'rejected') => void
  busy: boolean
  labels: { pending: string; approved: string; rejected: string; approve: string; reject: string }
}) {
  const t = useT()
  return <article className="rounded-[14px] border border-white/8 bg-[#101019] p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-semibold">{formatUsdc(request.amount)} · {user?.email || request.account_id}</h3><p className="mt-1 text-xs text-white/50">{request.method_id} · {new Date(request.created_at).toLocaleString(getLocaleTag())}</p></div><span className={`rounded-full px-3 py-1 text-[11px] ${request.status === 'pending' ? 'bg-amber-400/10 text-amber-300' : request.status === 'approved' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>{labels[request.status]}</span></div><dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2"><div><dt className="text-white/40">{t('admin.wallet.reference')}</dt><dd className="mt-1 break-all">{request.reference}</dd></div>{request.destination && <div><dt className="text-white/40">{t('admin.wallet.destination')}</dt><dd className="mt-1 break-all">{request.destination}</dd></div>}</dl>{request.admin_note && <p className="mt-3 text-xs text-white/60">{request.admin_note}</p>}{request.status === 'pending' && <div className="mt-4 border-t border-white/8 pt-3"><input value={note} onChange={e => onNote(e.target.value)} placeholder={t('admin.wallet.adminNote')} className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs"/><div className="mt-2 flex gap-2"><button disabled={busy} onClick={() => onDecision('approved')} className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black disabled:opacity-50">{labels.approve}</button><button disabled={busy} onClick={() => onDecision('rejected')} className="rounded-lg border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-300 disabled:opacity-50">{labels.reject}</button></div></div>}</article>
}
