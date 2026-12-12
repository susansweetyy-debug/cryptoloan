import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useT } from '../i18n'

export function LoginPage() {
  const navigate = useNavigate()
  const { adopt } = useAuth()
  const t = useT()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!supabase) {
      setError('account.login.notConfigured')
      return
    }

    setBusy(true)
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      if (signInError) throw signInError

      // La session est adoptée tout de suite : l'API rattache la session de
      // session applicative au compte dès la première requête.
      adopt(data.session)
      navigate('/compte', { replace: true })
    } catch (signInError) {
      setError(
        translateAuthError(
          signInError instanceof Error ? signInError.message : 'account.error.loginFailed',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.login.eyebrow')}</p>
        <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">{t('account.login.title')}</h1>
        {!isSupabaseConfigured ? (
          <p className="mt-6 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.05] p-4 text-[13px] leading-5 text-secondary">
            {t('account.login.unavailable')}
          </p>
        ) : (
          <form className="mt-7 space-y-4" onSubmit={submit}>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="login-email">{t('account.field.email')}</label>
              <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder={t('account.field.emailPlaceholder')} />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="login-password">{t('account.field.password')}</label>
              <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" />
            </div>
            {error && <p role="alert" className="text-[13px] leading-5 text-negative">{t(error)}</p>}
            <button type="submit" disabled={busy} className="h-11 w-full rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">
              {busy ? t('account.login.busy') : t('account.login.submit')}
            </button>
          </form>
        )}
        <p className="mt-5 text-center text-[13px] text-secondary">
          {t('account.login.noAccount')}{' '}
          <Link to="/inscription" className="font-semibold text-brand-light hover:underline">{t('account.action.createAccount')}</Link>
        </p>
      </section>
    </main>
  )
}
