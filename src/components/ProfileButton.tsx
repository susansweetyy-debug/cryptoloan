import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useT } from '../i18n'

/**
 * Bouton de profil : un avatar rond.
 * Sur mobile, aucun libellé n'est affiché — juste l'icône.
 */
export function ProfileButton() {
  const { user } = useAuth()
  const t = useT()

  const initial = user?.email?.trim()?.[0]?.toUpperCase() ?? ''
  const to = user ? '/compte' : '/connexion'
  const label = user ? t('nav.myAccount') : t('nav.login')

  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-secondary transition-colors hover:border-brand/50 hover:text-primary"
    >
      {user ? (
        <span className="text-[13px] font-bold text-brand-light">{initial}</span>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[17px] w-[17px]">
          <circle cx="12" cy="8.5" r="3.6" />
          <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" strokeLinecap="round" />
        </svg>
      )}
    </Link>
  )
}
