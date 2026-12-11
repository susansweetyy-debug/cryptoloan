import { discoverTiles } from '../data/content'
import { DiscoverArt } from './Mockups'
import { useT } from '../i18n'

export function DiscoverTiles() {
  const t = useT()

  return (
    <section id="decouvrir" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <h2 className="text-balance mb-10 max-w-[720px] text-[26px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary sm:text-[36px]">
          {t('home.discover.title')}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {discoverTiles.map((tile) => (
            <article
              key={tile.titleKey}
              className="group relative flex h-[300px] flex-col justify-end overflow-hidden rounded-[16px] bg-ink-850 p-6 transition-colors duration-300 hover:bg-ink-800"
            >
              <div className="absolute inset-0 opacity-70 transition-transform duration-500 group-hover:scale-105">
                <DiscoverArt variant={tile.art} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-ink-850/70 to-ink-850/10" />

              <div className="relative flex items-end justify-between gap-4">
                <div>
                  <h3 className="max-w-[280px] text-[21px] leading-[27px] font-semibold tracking-[-0.02em] text-primary">
                    {t(tile.titleKey)}
                  </h3>
                  <p className="mt-2 max-w-[300px] text-[14px] leading-[20px] text-secondary">
                    {t(tile.descriptionKey)}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-primary transition-colors group-hover:border-brand/60 group-hover:bg-brand/15">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
