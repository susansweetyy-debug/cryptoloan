import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { translateAuthError } from '../lib/auth-errors'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const { adopt } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!supabase) {
      setError('La connexion n’est pas encore configurée. Réessaie plus tard.')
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
      // jeu au compte dès la première requête.
      adopt(data.session)
      navigate('/compte', { replace: true })
    } catch (signInError) {
      setError(
        translateAuthError(
          signInError instanceof Error ? signInError.message : 'Connexion impossible. Vérifie tes identifiants.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Bienvenue</p>
        <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">Log in</h1>
        {!isSupabaseConfigured ? (
          <p className="mt-6 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.05] p-4 text-[13px] leading-5 text-secondary">
            La connexion est indisponible : la configuration Supabase publique manque sur ce déploiement.
          </p>
        ) : (
          <form className="mt-7 space-y-4" onSubmit={submit}>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="login-email">Adresse e-mail</label>
              <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder="nom@exemple.com" />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-secondary" htmlFor="login-password">Mot de passe</label>
              <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" />
            </div>
            {error && <p role="alert" className="text-[13px] leading-5 text-negative">{error}</p>}
            <button type="submit" disabled={busy} className="h-11 w-full rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">
              {busy ? 'Connexion…' : 'Log in'}
            </button>
          </form>
        )}
        <p className="mt-5 text-center text-[13px] text-secondary">
          Pas encore de compte ?{' '}
          <Link to="/inscription" className="font-semibold text-brand-light hover:underline">Créer un compte</Link>
        </p>
      </section>
    </main>
  )
}
