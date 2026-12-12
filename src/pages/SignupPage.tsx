import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useT } from '../i18n'

export function SignupPage() {
  const navigate = useNavigate()
  const { adopt } = useAuth()
  const t = useT()
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!supabase) {
      setError('account.signup.notConfigured')
      return
    }
    if (password.length < 8) {
      setError('account.error.passwordTooShort')
      return
    }
    const normalizedPhone = phone.replace(/[\s()-]/g, '')
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError('account.error.invalidPhone')
      return
    }

    setBusy(true)
    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { phone_number: normalizedPhone },
        },
      })

      if (signupError) throw signupError
      if (!data.session) {
        throw new Error('account.error.confirmationRequired')
      }

      // La session est adoptée tout de suite : l'API rattache la session de
      // session applicative au compte dès la première requête.
      adopt(data.session)
      navigate('/compte', { replace: true })
    } catch (signupError) {
      setError(
        translateAuthError(
          signupError instanceof Error ? signupError.message : 'account.error.signupFailed',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
        <>
            <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">{t('account.signup.eyebrow')}</p>
            <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">{t('account.signup.title')}</h1>
            <p className="mt-3 text-[14px] leading-5 text-secondary">{t('account.signup.subtitle')}</p>

            {!isSupabaseConfigured ? (
              <p className="mt-6 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.05] p-4 text-[13px] leading-5 text-secondary">
                {t('account.signup.unavailable')}
              </p>
            ) : (
              <form className="mt-7 space-y-4" onSubmit={submit}>
                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-email">{t('account.field.email')}</label>
                  <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder={t('account.field.emailPlaceholder')} />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-phone">{t('account.field.phone')}</label>
                  <input id="signup-phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder="+225 01 23 45 67 89" />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-password">{t('account.field.password')}</label>
                  <input id="signup-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder={t('account.password.placeholder')} />
                </div>

                {error && <p role="alert" className="text-[13px] leading-5 text-negative">{t(error)}</p>}
                <button type="submit" disabled={busy} className="h-11 w-full rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">
                  {busy ? t('account.signup.busy') : t('account.signup.submit')}
                </button>
              </form>
            )}
            <p className="mt-5 text-center text-[13px] text-secondary">
              {t('account.signup.hasAccount')}{' '}
              <Link to="/connexion" className="font-semibold text-brand-light hover:underline">{t('account.action.login')}</Link>
            </p>
        </>
      </section>
    </main>
  )
}
