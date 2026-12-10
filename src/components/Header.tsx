import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Brand } from './Brand'
import { nav } from '../data/content'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[16px] w-[16px]">
      <path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[16px] w-[16px]">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  )
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
      {open ? (
        <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
      )}
    </svg>
  )
}

const iconBg: Record<string, string> = {
  app: 'from-brand-light to-brand-deep',
  onchain: 'from-navy-600 to-navy-800',
  pay: 'from-positive to-navy-700',
  cronos: 'from-brand to-ink-800',
}

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpenMenu(null)
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setOpenMenu(null)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const active = nav.find((item) => item.label === openMenu)

  return (
    <header className="sticky top-0 z-50 bg-ink-900">
      <div className="container-page">
        <div className="flex h-[54px] items-center justify-between">
          {/* left: logo + nav */}
          <div className="flex shrink-0 items-center">
            <Link to="/" className="mr-2 flex w-[120px] items-center" aria-label="Cryptoloan — accueil">
              <Brand />
            </Link>

            <nav className="mx-3 hidden items-center lg:flex xl:mx-7">
              {nav.map((item) =>
                item.columns ? (
                  <div
                    key={item.label}
                    className="group relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                  >
                    <Link
                      to={item.href ?? '/'}
                      className={`block cursor-pointer pt-[28px] pr-5 pb-[30px] text-[14px] leading-[20px] font-medium transition-colors hover:text-muted xl:pr-8 ${
                        openMenu === item.label ? 'text-muted' : 'text-primary'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href ?? '/'}
                    className="block pt-[28px] pr-5 pb-[30px] text-[14px] leading-[20px] font-medium text-primary transition-colors hover:text-muted"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </div>

          {/* right: actions */}
          <div className="flex items-center gap-2">
            <button
              className="hidden h-8 w-[140px] items-center gap-2 rounded-[24px] border-[1.5px] border-white/10 px-3 text-muted transition-colors hover:border-white/25 xl:flex"
              aria-label="Rechercher"
            >
              <SearchIcon />
              <span className="w-[54px] px-0.5" />
              <span className="flex h-5 w-5 items-center justify-center rounded-[4px] bg-ink-600 text-[14px] leading-5 font-medium tracking-[0.14px] text-muted">
                /
              </span>
            </button>

            <a
              href="#connexion"
              className="hidden h-8 items-center justify-center rounded-[24px] bg-brand/20 px-3 text-[14px] leading-5 font-semibold whitespace-nowrap text-brand-light backdrop-blur-[12px] transition-colors hover:bg-brand/30 sm:flex"
            >
              Se connecter
            </a>
            <a
              href="#inscription"
              className="hidden h-8 items-center justify-center rounded-[72px] bg-brand px-3 text-[14px] leading-5 font-semibold whitespace-nowrap text-primary transition-opacity hover:opacity-90 sm:flex"
            >
              S&apos;inscrire
            </a>

            <button
              className="hidden h-8 w-8 items-center justify-center rounded-[24px] border-[1.5px] border-white/10 transition-colors hover:bg-white/10 md:flex"
              aria-label="Télécharger l'application"
            >
              <DownloadIcon />
            </button>
            <button
              className="hidden h-8 w-8 items-center justify-center rounded-[24px] border-[1.5px] border-white/10 transition-colors hover:bg-white/10 md:flex"
              aria-label="Changer de pays / de langue"
            >
              <GlobeIcon />
            </button>

            <button
              className="flex h-8 w-8 items-center justify-center rounded-[24px] border-[1.5px] border-white/10 transition-colors hover:bg-white/10 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
            >
              <MenuIcon open={mobileOpen} />
            </button>
          </div>
        </div>
      </div>

      {/* mega menu */}
      {active?.columns && (
        <div
          onMouseLeave={() => setOpenMenu(null)}
          className="absolute inset-x-0 top-[54px] hidden border-t border-white/5 bg-ink-900 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] lg:block"
        >
          <div className="container-page">
            <div className="mx-auto flex max-w-[1108px] flex-wrap gap-6 py-7">
              {active.columns.map((col, i) => (
                <div key={col.title ?? col.heading ?? i} className="w-[238px]">
                  {col.heading && (
                    <div className="block h-8 text-[12px] leading-4 font-semibold text-secondary transition-colors hover:text-brand-light">
                      {col.heading}
                    </div>
                  )}

                  {col.title && (
                    <div className="flex gap-3">
                      <div
                        className={`h-10 w-10 shrink-0 rounded-[10px] bg-gradient-to-br ${iconBg[col.icon ?? 'app']}`}
                      />
                      <div className="flex flex-col gap-1">
                        <span className="block text-[14px] leading-5 font-medium text-primary">
                          {col.title}
                        </span>
                        <span className="block text-[12px] leading-5 font-medium tracking-[0.12px] text-secondary">
                          {col.subtitle}
                        </span>
                      </div>
                    </div>
                  )}

                  {col.cta && (
                    <div className="mt-6 mb-4 flex items-center gap-2">
                      <Link
                        to={col.cta.href}
                        className="flex h-8 items-center justify-center rounded-[24px] border border-white/10 px-3 text-[14px] leading-5 font-medium text-primary transition-colors hover:bg-white/10"
                      >
                        {col.cta.label}
                      </Link>
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-[24px] border-[1.5px] border-white/10 transition-colors hover:bg-white/10"
                        aria-label="Télécharger l'application"
                      >
                        <DownloadIcon />
                      </button>
                    </div>
                  )}

                  {col.links && (
                    <div className="mt-2">
                      {col.links.map((link) => (
                        <Link
                          key={link.label}
                          to={link.href}
                          className="block text-[18px] leading-8 font-semibold text-primary transition-colors hover:text-brand-light"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-[54px] max-h-[calc(100vh-54px)] overflow-y-auto border-t border-white/5 bg-ink-900 lg:hidden">
          <div className="container-page py-5">
            {nav.map((item) => (
              <div key={item.label} className="border-b border-white/6 py-4">
                <Link to={item.href ?? '/'} className="text-[14px] font-semibold text-primary">
                  {item.label}
                </Link>
                {item.columns && (
                  <div className="mt-2 space-y-1">
                    {item.columns.flatMap((c) => c.links ?? []).map((link) => (
                      <Link
                        key={link.label}
                        to={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-[14px] text-secondary"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-5 flex gap-2">
              <a
                href="#connexion"
                className="flex h-9 flex-1 items-center justify-center rounded-[24px] bg-brand/20 text-[14px] font-semibold text-brand-light"
              >
                Se connecter
              </a>
              <a
                href="#inscription"
                className="flex h-9 flex-1 items-center justify-center rounded-[24px] bg-brand text-[14px] font-semibold text-primary"
              >
                S&apos;inscrire
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
