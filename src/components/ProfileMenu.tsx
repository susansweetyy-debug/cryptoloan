import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useT } from '../i18n'

/**
 * Bouton de profil : un avatar rond qui ouvre le menu du compte.
 *
 * Le menu donne accès au profil, aux fonds, aux réglages, au contact et à la
 * déconnexion. Sans session, le bouton mène directement à la connexion.
 */
export function ProfileMenu({ onContact }: { onContact: () => void }) {
  const { user, loading, signOut } = useAuth()
  const t = useT()
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const buttonClass =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-secondary transition-colors hover:border-brand/50 hover:text-primary'

  if (!loading && !user) {
    return (
      <Link to="/connexion" aria-label={t('nav.login')} title={t('nav.login')} className={buttonClass}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[17px] w-[17px]">
          <circle cx="12" cy="8.5" r="3.6" />
          <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" strokeLinecap="round" />
        </svg>
      </Link>
    )
  }

  const initial = user?.email?.trim()?.[0]?.toUpperCase() ?? ''
  const itemClass =
    'block w-full px-4 py-2.5 text-left text-[13px] font-medium text-secondary transition-colors hover:bg-white/[0.06] hover:text-primary'

  return (
    <div className="relative shrink-0" ref={container}>
      <button
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('nav.profileMenu')}
        title={t('nav.profileMenu')}
        className={buttonClass}
      >
        {user ? (
          <span className="text-[13px] font-bold text-brand-light">{initial}</span>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[17px] w-[17px]">
            <circle cx="12" cy="8.5" r="3.6" />
            <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-[60] mt-2 w-[232px] overflow-hidden rounded-[14px] border border-white/10 bg-ink-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
        >
          <div className="border-b border-white/8 px-4 py-3">
            <p className="truncate text-[12px] text-muted">{user?.email}</p>
          </div>

          <Link to="/compte#profile" onClick={() => setOpen(false)} className={itemClass} role="menuitem">
            {t('nav.editProfile')}
          </Link>
          <Link to="/compte#funds" onClick={() => setOpen(false)} className={itemClass} role="menuitem">
            {t('nav.funds')}
          </Link>
          <Link to="/reglages" onClick={() => setOpen(false)} className={itemClass} role="menuitem">
            {t('nav.settings')}
          </Link>

          <button
            onClick={() => {
              setOpen(false)
              onContact()
            }}
            className={itemClass}
            role="menuitem"
          >
            {t('nav.contact')}
          </button>

          <div className="border-t border-white/8">
            <button
              onClick={() => {
                setOpen(false)
                void signOut()
              }}
              className={`${itemClass} text-negative`}
              role="menuitem"
            >
              {t('nav.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
