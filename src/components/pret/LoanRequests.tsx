import { useState } from 'react'
import {
  uploadLoanDocument,
  type LoanApplication,
} from '../../lib/loan-api'
import { formatPercent, formatUsdc, formatUnits } from '../../lib/format'

/**
 * Panneau « Mes demandes » : l'historique du client, ses notifications et
 * les pièces à déposer. C'est ici que le client voit l'avancement de son
 * dossier et qu'il dépose les documents demandés par l'administration.
 */
export function LoanRequests({
  applications,
  onChanged,
  onDepositCollateral,
  onRequestWithdrawal,
  busy = false,
}: {
  applications: LoanApplication[]
  onChanged: () => void
  onDepositCollateral?: (loan: LoanApplication) => void
  onRequestWithdrawal?: (loan: LoanApplication) => void
  busy?: boolean
}) {
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)

  const upload = async (application: LoanApplication, slotId: string, file: File) => {
    setUploading(slotId)
    setError(null)
    try {
      await uploadLoanDocument(application.id, slotId, file)
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Téléversement impossible.')
    } finally {
      setUploading(null)
    }
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
        <h2 className="text-[16px] font-semibold text-primary">Mes demandes</h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted">
          Aucune demande pour le moment. Vos dossiers, notifications et pièces à déposer
          apparaîtront ici.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[16px] font-semibold text-primary">Mes demandes</h2>

      {error && <p className="text-[13px] font-medium text-negative">{error}</p>}

      {applications.map((application) => {
        const pendingDocuments = application.documents.filter((d) => d.status === 'pending')
        const notifications = application.notifications.slice(0, 3)

        return (
          <article
            key={application.id}
            className="rounded-[16px] border border-white/8 bg-ink-850 p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-primary">
                {formatUsdc(application.amount)} sur {application.months} mois
              </h3>
              <span className="text-[12px] text-muted">
                {application.status === 'submitted' && 'En cours d’instruction'}
                {application.status === 'needs_documents' && 'Pièces complémentaires demandées'}
                {application.status === 'approved' && 'Approuvée'}
                {application.status === 'rejected' && 'Refusée'}
              </span>
            </div>

            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[12px] sm:grid-cols-2">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">APR</dt>
                <dd className="font-semibold text-secondary">{formatPercent(application.apr)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">Mensualité</dt>
                <dd className="font-semibold text-secondary">{formatUsdc(application.monthly)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">Collatéral</dt>
                <dd className="font-semibold text-secondary">{application.collateralSymbol}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">Garantie exigée</dt>
                <dd className="font-semibold text-secondary">
                  {formatUsdc(application.collateralRequired)}
                </dd>
              </div>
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
                  Pièces à déposer ({pendingDocuments.length})
                </p>
                <ul className="mt-3 space-y-3">
                  {pendingDocuments.map((document) => (
                    <li key={document.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] text-secondary">{document.label}</span>
                      <label className="cursor-pointer rounded-[8px] border border-white/12 px-3 py-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary">
                        {uploading === document.id ? 'Envoi…' : 'Choisir un fichier'}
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
                  PDF, JPEG, PNG ou WEBP, 5 Mo maximum par pièce.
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
                      <span className="text-positive">Reçue</span>
                    </li>
                  ))}
              </ul>
            )}

            {/* Actions */}
            {application.status === 'approved' && !application.collateral && (
              <button
                type="button"
                onClick={() => onDepositCollateral?.(application)}
                disabled={busy}
                className="mt-4 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                Déposer la garantie ({formatUsdc(application.collateralRequired)} ·{' '}
                {formatUnits(application.collateralUnitsRequired)} {application.collateralSymbol})
              </button>
            )}

            {application.status === 'approved' && application.collateral && (
              <div className="mt-4 rounded-[12px] border border-positive/25 bg-positive/[0.05] p-4">
                <p className="text-[12px] leading-4 text-secondary">
                  Garantie constituée : {formatUsdc(application.collateral.valueUsdc)} (
                  {formatUnits(application.collateral.units)} {application.collateral.symbol}). Le
                  retrait du montant du prêt est ouvert.
                </p>
                {!application.withdrawalRequestId && onRequestWithdrawal && (
                  <button
                    type="button"
                    onClick={() => onRequestWithdrawal(application)}
                    disabled={busy}
                    className="mt-3 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    Demander le retrait ({formatUsdc(application.amount)})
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
