import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { PayoutPanel } from '../components/game/PayoutPanel'
import { isSoundEnabled, setSoundEnabled } from '../lib/game-audio'
import { selfExclude } from '../lib/game-api'
import { useT } from '../i18n'

/**
 * Réglages : payout, sécurité et préférences de jeu.
 *
 * Les fonds ne sont pas ici : ils se pilotent depuis le compte.
 */
export function SettingsPage() {
  const { user, loading, changePassword } = useAuth()
  const t = useT()
  const [password, setPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [sound, setSound] = useState(isSoundEnabled())
  const [exclusionBusy, setExclusionBusy] = useState(false)
  const [exclusionMessage, setExclusionMessage] = useState('')

  useEffect(() => {
    setSound(isSoundEnabled())
  }, [])

  const submitPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (password.length < 8) {
      setPasswordError('account.error.passwordTooShort')
      return
    }

    setPasswordBusy(true)
    try {
      await changePassword(password)
      setPassword('')
      setPasswordMessage('account.password.updated')
    } catch (error) {
      setPasswordError(
        translateAuthError(error instanceof Error ? error.message : 'account.error.passwordChangeFailed'),
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  const excludeFromGame = async (durationMs: number) => {
    setExclusionBusy(true)
    setExclusionMessage('')
    try {
      await selfExclude(durationMs)
      setExclusionMessage(t('settings.responsible.enabled'))
    } catch (error) {
      setExclusionMessage(error instanceof Error ? error.message : t('game.error.action'))
    } finally {
      setExclusionBusy(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-[760px]">
          <p className="text-[13px] text-secondary">{t('account.loading')}</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
        <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('settings.title')}</p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            {t('account.signedOut.title')}
          </h1>
          <p className="mt-3 text-[14px] leading-5 text-secondary">{t('account.signedOut.subtitle')}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/connexion" className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90">
              {t('account.action.login')}
            </Link>
            <Link to="/inscription" className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-white/10 px-5 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10">
              {t('account.action.createAccount')}
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-[760px] space-y-6">
        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
            {t('settings.title')}
          </p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">
            {t('settings.title')}
          </h1>
          <p className="mt-3 text-[14px] leading-5 text-secondary">{t('settings.subtitle')}</p>
          <Link
            to="/compte"
            className="mt-5 inline-block text-[13px] font-semibold text-brand-light transition-colors hover:text-primary"
          >
            {t('settings.back')}
          </Link>
        </section>

        <PayoutPanel />

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-primary">{t('settings.responsible.title')}</h2>
          <p className="mt-2 text-[13px] leading-5 text-secondary">{t('settings.responsible.hint')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { id: '24h', ms: 24 * 60 * 60 * 1000 },
              { id: '7d', ms: 7 * 24 * 60 * 60 * 1000 },
              { id: '30d', ms: 30 * 24 * 60 * 60 * 1000 },
            ].map((duration) => (
              <button
                key={duration.id}
                onClick={() => void excludeFromGame(duration.ms)}
                disabled={exclusionBusy}
                className="h-10 rounded-[10px] border border-white/10 px-4 text-[13px] font-semibold text-secondary transition-colors hover:border-negative/50 hover:text-primary disabled:opacity-50"
              >
                {t(`game.exclude.${duration.id}`)}
              </button>
            ))}
          </div>
          {exclusionMessage && <p className="mt-4 text-[13px] text-secondary">{exclusionMessage}</p>}
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-primary">{t('account.security.title')}</h2>
          <p className="mt-2 text-[13px] text-secondary">{t('account.security.hint')}</p>
          <form className="mt-5 space-y-4" onSubmit={submitPassword}>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="settings-password">
                {t('account.password.label')}
              </label>
              <input
                id="settings-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
                placeholder={t('account.password.placeholder')}
              />
            </div>
            {passwordMessage && <p className="text-[13px] text-positive">{t(passwordMessage)}</p>}
            {passwordError && <p className="text-[13px] text-negative">{t(passwordError)}</p>}
            <button
              type="submit"
              disabled={passwordBusy}
              className="h-11 rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {passwordBusy ? t('account.password.updating') : t('account.password.submit')}
            </button>
          </form>
        </section>

        <section className="rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-primary">{t('settings.sound.title')}</h2>
          <p className="mt-2 text-[13px] text-secondary">{t('settings.sound.hint')}</p>
          <button
            onClick={() => {
              const next = !sound
              setSound(next)
              setSoundEnabled(next)
            }}
            className="mt-5 h-11 rounded-[10px] border border-white/10 px-5 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10"
          >
            {sound ? t('settings.sound.on') : t('settings.sound.off')}
          </button>
        </section>
      </div>
    </main>
  )
}
