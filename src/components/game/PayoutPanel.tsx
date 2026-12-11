import { useEffect, useState } from 'react'
import { fetchSession, savePayoutSettings, type SessionState } from '../../lib/game-api'
import { useT } from '../../i18n'

/**
 * Paramètres de payout : adresse de destination et mot de passe de retrait.
 *
 * Ils vivent dans les réglages : l'adresse sert à toutes les demandes de
 * retrait, le mot de passe les autorise.
 */
export function PayoutPanel() {
  const t = useT()
  const [session, setSession] = useState<SessionState | null>(null)
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    fetchSession()
      .then(setSession)
      .catch(() => undefined)
  }, [])

  const save = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const { session: updated } = await savePayoutSettings(address, password)
      setSession(updated)
      setPassword('')
      setNotice(t('game.account.payout.saved'))
    } catch (e) {
      setError(e instanceof Error ? e.message : t('game.account.error.action'))
    } finally {
      setBusy(false)
    }
  }

  if (!session) {
    return (
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[14px] text-secondary">{t('game.account.loading')}</p>
      </div>
    )
  }

  const inputClass =
    'mt-2 h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none'

  return (
    <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
      <h3 className="text-[15px] font-semibold text-primary">{t('game.account.payout.title')}</h3>
      <p className="mt-1.5 text-[12px] leading-4 text-muted">{t('game.account.payout.intro')}</p>

      <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-address">
        {t('game.account.payout.address')}
      </label>
      <input
        id="payout-address"
        className={inputClass}
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder={session.payout.address || t('game.account.payout.addressPlaceholder')}
        autoComplete="off"
      />

      <label className="mt-3 block text-[11px] text-secondary" htmlFor="payout-password">
        {t('game.account.password.label')}
      </label>
      <input
        id="payout-password"
        type="password"
        className={inputClass}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={t('game.account.password.placeholder')}
        autoComplete="new-password"
      />

      <button
        onClick={() => void save()}
        disabled={busy}
        className="mt-3 h-10 w-full rounded-[10px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {session.payout.configured ? t('game.account.payout.update') : t('game.account.payout.save')}
      </button>

      {session.payout.configured && (
        <p className="mt-2 text-[11px] text-muted">
          {t('game.account.payout.savedAddress', { address: session.payout.address })}
        </p>
      )}

      {(error || notice) && (
        <p
          className={`mt-2 text-[13px] font-medium ${
            error ? 'text-negative' : 'text-positive'
          }`}
        >
          {error || notice}
        </p>
      )}
    </div>
  )
}
