import { useT } from '../i18n'

const paths = [
  {
    eyebrowKey: 'home.paths.1.eyebrow',
    titleKey: 'home.paths.1.title',
    descriptionKey: 'home.paths.1.desc',
    ctaKey: 'home.paths.1.cta',
    art: (
      <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="path-app" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#1199FA" stopOpacity="0.85" />
            <stop offset="1" stopColor="#04274B" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="122" rx="54" ry="9" fill="#000" opacity="0.35" />
        <rect x="66" y="22" width="68" height="106" rx="14" fill="url(#path-app)" stroke="#4DB5FF" strokeOpacity="0.45" />
        <rect x="76" y="38" width="48" height="6" rx="3" fill="#F7F9FA" opacity="0.8" />
        <rect x="76" y="52" width="34" height="10" rx="3" fill="#F7F9FA" opacity="0.45" />
        <rect x="76" y="72" width="48" height="22" rx="6" fill="#F7F9FA" opacity="0.12" />
        <rect x="76" y="100" width="48" height="22" rx="6" fill="#F7F9FA" opacity="0.12" />
      </svg>
    ),
  },
  {
    eyebrowKey: 'home.paths.2.eyebrow',
    titleKey: 'home.paths.2.title',
    descriptionKey: 'home.paths.2.desc',
    ctaKey: 'home.paths.2.cta',
    art: (
      <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="path-wallet" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#92D1FF" stopOpacity="0.8" />
            <stop offset="1" stopColor="#04274B" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="124" rx="50" ry="8" fill="#000" opacity="0.35" />
        <path d="M100 20 148 42v34c0 26-20 46-48 56-28-10-48-30-48-56V42l48-22Z" fill="url(#path-wallet)" />
        <path d="m84 76 12 12 22-26" stroke="#06101F" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
]

export function PlatformPaths() {
  const t = useT()

  return (
    <section id="plateforme" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <h2 className="text-balance mb-10 max-w-[760px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
          {t('home.paths.title')}
        </h2>

        <div className="grid gap-4 lg:grid-cols-2">
          {paths.map((p) => (
            <article
              key={p.titleKey}
              className="group relative overflow-hidden rounded-[16px] bg-ink-850 p-8 transition-colors duration-300 hover:bg-ink-800"
            >
              <div className="relative z-10 max-w-[360px]">
                <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
                  {t(p.eyebrowKey)}
                </p>
                <h3 className="mt-2 text-[24px] leading-[30px] font-semibold tracking-[-0.02em] text-primary">
                  {t(p.titleKey)}
                </h3>
                <p className="mt-2 text-[15px] leading-[22px] text-secondary">{t(p.descriptionKey)}</p>
                <a
                  href="#plateforme"
                  className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-light transition-colors hover:text-primary"
                >
                  {t(p.ctaKey)}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>

              <div className="pointer-events-none absolute -right-6 -bottom-8 h-[240px] w-[240px] opacity-70 transition-transform duration-500 group-hover:scale-105">
                {p.art}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
