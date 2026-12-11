import { useState } from 'react'
import { useLocale, useT } from '../i18n'
import { LOCALE_LABELS } from '../i18n/types'

const groups = [
  {
    titleKey: 'footer.group.loan',
    links: [
      { labelKey: 'footer.link.apply', href: '/pret/demande' },
      { labelKey: 'footer.link.rates', href: '/pret#taux' },
      { labelKey: 'footer.link.create', href: '/inscription' },
    ],
  },
  {
    titleKey: 'footer.group.understand',
    links: [
      { labelKey: 'footer.link.how', href: '/pret#pretapes' },
      { labelKey: 'footer.link.faq', href: '/pret#faq' },
    ],
  },
  {
    titleKey: 'footer.group.brand',
    links: [
      { labelKey: 'footer.link.home', href: '/' },
      { labelKey: 'footer.link.games', href: '/jeux' },
    ],
  },
]

export function Footer() {
  const [openGroups, setOpenGroups] = useState<string[]>([])
  const t = useT()
  const { locale } = useLocale()

  const toggle = (title: string) =>
    setOpenGroups((prev) =>
      prev.includes(title) ? prev.filter((other) => other !== title) : [...prev, title],
    )

  return (
    <footer className="bg-ink-900 pt-16 sm:pt-20">
      <div className="container-content">
        <div className="flex items-center gap-2 text-[14px] font-medium text-secondary">
          <span>{LOCALE_LABELS[locale]}</span>
          <span className="h-4 w-px bg-white/15" />
          <span>{t('footer.unit')}</span>
        </div>

        <div className="mt-8 h-px w-full bg-white/8" />

        <div className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-2 sm:py-10 lg:grid-cols-3">
          {groups.map((group) => {
            const isOpen = openGroups.includes(group.titleKey)
            return (
              <div key={group.titleKey} className="border-b border-white/6 py-3 sm:border-0 sm:py-0">
                <button
                  onClick={() => toggle(group.titleKey)}
                  className="flex w-full items-center justify-between text-left lg:pointer-events-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-[15px] font-semibold text-primary">{t(group.titleKey)}</span>
                  <span className={`text-secondary transition-transform lg:hidden ${isOpen ? 'rotate-45' : ''}`}>＋</span>
                </button>
                <ul className={`mt-4 space-y-2.5 lg:block ${isOpen ? 'max-lg:block' : 'max-lg:hidden'}`}>
                  {group.links.map((link) => (
                    <li key={link.labelKey}>
                      <a href={link.href} className="text-[14px] text-secondary transition-colors hover:text-primary">
                        {t(link.labelKey)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <p className="text-[15px] font-semibold tracking-[-0.01em] text-secondary">
          {t('footer.tagline')}
        </p>

        <div className="mt-8 border-t border-white/8 py-8">
          <p className="text-[13px] leading-5 text-muted">{t('footer.copyright')}</p>
          <p className="mt-3 max-w-3xl text-[12px] leading-5 text-muted">{t('footer.disclaimer')}</p>
        </div>
      </div>
    </footer>
  )
}
