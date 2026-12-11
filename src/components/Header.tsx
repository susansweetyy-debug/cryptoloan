import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Brand } from './Brand'
import { nav } from '../data/content'
import { useAuth } from '../lib/auth'
import { useT } from '../i18n'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ProfileMenu } from './ProfileMenu'
import { SupportModal } from './SupportModal'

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
  const [supportOpen, setSupportOpen] = useState(false)
  const location = useLocation()
  const { user, loading, signOut } = useAuth()
  const t = useT()

  useEffect(() => {
    setOpenMenu(null)
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setOpenMenu(null)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const active = nav.find((item) => t(item.labelKey) === openMenu)

  return (
    <header className="sticky top-0 z-50 bg-ink-900">
      <div className="container-page">
        <div className="flex h-[54px] items-center justify-between">
          {/* left: logo + nav */}
          <div className="flex shrink-0 items-center">
            <Link to="/" className="mr-2 flex w-[120px] items-center" aria-label="Cryptoloan — home">
              <Brand />
            </Link>

            <nav className="mx-3 hidden items-center lg:flex xl:mx-7">
              {nav.map((item) =>
                item.columns ? (
                  <div
                    key={item.labelKey}
                    className="group relative"
                    onMouseEnter={() => setOpenMenu(t(item.labelKey))}
                  >
                    <Link
                      to={item.href ?? '/'}
                      className={`block cursor-pointer pt-[28px] pr-5 pb-[30px] text-[14px] leading-[20px] font-medium transition-colors hover:text-muted xl:pr-8 ${
                        openMenu === t(item.labelKey) ? 'text-muted' : 'text-primary'
                      }`}
                    >
                      {t(item.labelKey)}
                    </Link>
                  </div>
                ) : (
                  <Link
                    key={item.labelKey}
                    to={item.href ?? '/'}
                    className="block pt-[28px] pr-5 pb-[30px] text-[14px] leading-[20px] font-medium text-primary transition-colors hover:text-muted"
                  >
                    {t(item.labelKey)}
                  </Link>
                ),
              )}
            </nav>
          </div>

          {/* right: language, profile menu and loan CTA */}
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ProfileMenu onContact={() => setSupportOpen(true)} />
            {loading ? null : !user ? (
              <>
                <Link to="/connexion" className="hidden h-8 items-center justify-center rounded-[24px] border border-white/10 px-4 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10 sm:flex">
                  {t('nav.login')}
                </Link>
                <Link to="/inscription" className="hidden h-8 items-center justify-center rounded-[24px] border border-white/10 px-4 text-[14px] font-semibold text-primary transition-colors hover:bg-white/10 sm:flex">
                  {t('nav.createAccount')}
                </Link>
              </>
            ) : null}
            <Link to="/pret/demande" className="hidden h-8 items-center justify-center rounded-[24px] bg-brand px-4 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 sm:flex">
              {t('nav.request')}
            </Link>

            <button
              className="flex h-8 w-8 items-center justify-center rounded-[24px] border border-[1.5px] border-white/10 transition-colors hover:bg-white/10 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? t('nav.menu.close') : t('nav.menu.open')}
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
                <div key={col.headingKey ?? i} className="w-[238px]">
                  {col.headingKey && (
                    <div className="block h-8 text-[12px] leading-4 font-semibold text-secondary transition-colors hover:text-brand-light">
                      {t(col.headingKey)}
                    </div>
                  )}

                  {col.titleKey && (
                    <div className="flex gap-3">
                      <div
                        className={`h-10 w-10 shrink-0 rounded-[10px] bg-gradient-to-br ${iconBg[col.icon ?? 'app']}`}
                      />
                      <div className="flex flex-col gap-1">
                        <span className="block text-[14px] leading-5 font-medium text-primary">
                          {t(col.titleKey)}
                        </span>
                        {col.subtitleKey && (
                          <span className="block text-[12px] leading-5 font-medium tracking-[0.12px] text-secondary">
                            {t(col.subtitleKey)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {col.cta && (
                    <div className="mt-6 mb-4 flex items-center gap-2">
                      <Link
                        to={col.cta.href}
                        className="flex h-8 items-center justify-center rounded-[24px] border border-white/10 px-3 text-[14px] leading-5 font-medium text-primary transition-colors hover:bg-white/10"
                      >
                        {t(col.cta.labelKey)}
                      </Link>
                    </div>
                  )}

                  {col.links && (
                    <div className="mt-2">
                      {col.links.map((link) => (
                        <Link
                          key={link.labelKey}
                          to={link.href}
                          className="block py-1.5 text-[18px] leading-8 font-semibold text-primary transition-colors hover:text-brand-light"
                        >
                          {t(link.labelKey)}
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
              <div key={item.labelKey} className="border-b border-white/6 py-4">
                <Link to={item.href ?? '/'} className="text-[14px] font-semibold text-primary">
                  {t(item.labelKey)}
                </Link>
                {item.columns && (
                  <div className="mt-2 space-y-1">
                    {item.columns.flatMap((c) => c.links ?? []).map((link) => (
                      <Link
                        key={link.labelKey}
                        to={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-[14px] text-secondary"
                      >
                        {t(link.labelKey)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link to="/pret/demande" onClick={() => setMobileOpen(false)} className="mt-5 flex h-10 items-center justify-center rounded-[24px] bg-brand text-[14px] font-semibold text-primary">
              {t('nav.request')}
            </Link>
            {loading ? null : user ? (
              <>
                <Link to="/compte#profile" onClick={() => setMobileOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary">
                  {t('nav.editProfile')}
                </Link>
                <Link to="/compte#funds" onClick={() => setMobileOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary">
                  {t('nav.funds')}
                </Link>
                <Link to="/reglages" onClick={() => setMobileOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary">
                  {t('nav.settings')}
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    setSupportOpen(true)
                  }}
                  className="mt-2 flex h-10 w-full items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary"
                >
                  {t('nav.contact')}
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    void signOut()
                  }}
                  className="mt-2 flex h-10 w-full items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-secondary"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link to="/connexion" onClick={() => setMobileOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary">
                  {t('nav.login')}
                </Link>
                <Link to="/inscription" onClick={() => setMobileOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[24px] border border-white/10 text-[14px] font-semibold text-primary">
                  {t('nav.createAccount')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </header>
  )
}
