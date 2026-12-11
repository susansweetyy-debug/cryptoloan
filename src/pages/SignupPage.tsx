import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function SignupPage() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [accountCreated, setAccountCreated] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!supabase) {
      setError('L’inscription n’est pas encore configurée. Réessaie plus tard.')
      return
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    const normalizedPhone = phone.replace(/[\s()-]/g, '')
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError('Saisis un numéro international valide avec son indicatif, par exemple +2250123456789.')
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
        throw new Error('Supabase demande encore une confirmation. Désactive le réglage « Confirm email » puis réessaie.')
      }

      setAccountCreated(true)
    } catch (signupError) {
      setError(signupError instanceof Error ? signupError.message : 'Inscription impossible. Réessaie.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-ink-900 px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-[500px] rounded-[20px] border border-white/8 bg-ink-850 p-6 sm:p-9">
        {accountCreated ? (
          <>
            <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Inscription terminée</p>
            <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">Ton compte est créé</h1>
            <p className="mt-4 text-[15px] leading-6 text-secondary">
              Tu es connecté à Cryptoloan. Ton adresse e-mail et ton numéro sont enregistrés avec ton compte.
            </p>
            <Link to="/" className="mt-7 inline-flex h-10 items-center rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary">Retour à l’accueil</Link>
          </>
        ) : (
          <>
            <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Créer un compte</p>
            <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.03em] text-primary">Rejoins Cryptoloan</h1>
            <p className="mt-3 text-[14px] leading-5 text-secondary">Ton compte est créé immédiatement. Le téléphone sert à te contacter, sans code SMS.</p>

            {!isSupabaseConfigured ? (
              <p className="mt-6 rounded-[10px] border border-amber-300/25 bg-amber-300/[0.05] p-4 text-[13px] leading-5 text-secondary">
                L’inscription est indisponible : la configuration Supabase publique manque sur ce déploiement.
              </p>
            ) : (
              <form className="mt-7 space-y-4" onSubmit={submit}>
                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-email">Adresse e-mail</label>
                  <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder="nom@exemple.com" />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-phone">Numéro de téléphone</label>
                  <input id="signup-phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder="+225 01 23 45 67 89" />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-secondary" htmlFor="signup-password">Mot de passe</label>
                  <input id="signup-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[14px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none" placeholder="8 caractères minimum" />
                </div>

                {error && <p role="alert" className="text-[13px] leading-5 text-negative">{error}</p>}
                <button type="submit" disabled={busy} className="h-11 w-full rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50">
                  {busy ? 'Création du compte…' : 'Créer mon compte'}
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </main>
  )
}
