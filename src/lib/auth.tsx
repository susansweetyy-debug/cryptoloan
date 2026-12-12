/**
 * Session du client (Supabase Auth).
 *
 * Le front écoute les changements de session et les publie à l'application :
 * l'en-tête affiche l'état connecté, la page « Mon compte » donne les
 * informations du compte, et le jeton d'accès accompagne les appels à l'API
 * pour rattacher la session applicative au compte authentifié.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { setSessionToken } from './session-store'
import { supabase } from './supabase'

export type AuthState = {
  session: Session | null
  user: User | null
  /** Vrai tant que la session n'est pas encore connue (chargement de page). */
  loading: boolean
  /** Déconnexion : le compte n'est plus rattaché à la session applicative. */
  signOut: () => Promise<void>
  /** Changement de mot de passe du compte connecté. */
  changePassword: (password: string) => Promise<void>
  /**
   * Adopte une session obtenue ailleurs (connexion, inscription) : elle est
   * publiée immédiatement, sans attendre le retour de l'écouteur.
   */
  adopt: (session: Session | null) => void
}

const AuthContext = createContext<AuthState>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
  changePassword: async () => {},
  adopt: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  /** Vrai une fois la session connue : avant, les appels à l'API l'attendent. */
  const [resolved, setResolved] = useState(false)

  useEffect(() => {
    if (!supabase) {
      // Sans configuration, aucune session n'existe : les appels à l'API
      // repartent sans attendre.
      setSessionToken(null)
      setResolved(true)
      setLoading(false)
      return
    }

    let active = true

    // Session au chargement : le jeton est conservé dans le stockage local.
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session ?? null)
      setResolved(true)
      setLoading(false)
    })

    // Changements ultérieurs : connexion, déconnexion, renouvellement de jeton.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setResolved(true)
      setLoading(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Le jeton d'accès accompagne les appels à l'API : c'est lui qui rattache
  // la session applicative au compte connecté. Tant qu'il n'est pas connu, les
  // appels l'attendent au lieu de partir sans identité.
  useEffect(() => {
    if (!resolved) return
    setSessionToken(session?.access_token ?? null)
  }, [session, resolved])

  const adopt = useCallback((next: Session | null) => {
    // Le jeton est transmis à l'API avant le changement d'écran : la première
    // requête du client porte déjà l'identité du compte.
    setSessionToken(next?.access_token ?? null)
    setSession(next)
    setResolved(true)
    setLoading(false)
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      adopt,
      signOut: async () => {
        if (!supabase) return
        await supabase.auth.signOut()
        // La session applicative n'est plus rattachée au compte.
        setSessionToken(null)
      },
      changePassword: async (password: string) => {
        if (!supabase) throw new Error('La connexion n’est pas configurée.')
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
      },
    }),
    [session, loading, adopt],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Session courante : `user` est null tant que le client n'est pas connecté. */
export function useAuth(): AuthState {
  return useContext(AuthContext)
}
