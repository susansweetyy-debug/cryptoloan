import { productTiles } from '../data/content'
import { TileArt } from './Mockups'
import { useT } from '../i18n'

export function ProductTiles() {
  const t = useT()

  return (
    <section id="produits" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {productTiles.map((tile) => (
            <article
              key={tile.titleKey}
              className="group flex flex-col overflow-hidden rounded-[16px] bg-ink-850 transition-colors duration-300 hover:bg-ink-800"
            >
              <div className="relative h-[190px] overflow-hidden bg-ink-800">
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                  <TileArt variant={tile.art} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-ink-850/20 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[20px] leading-[26px] font-semibold tracking-[-0.02em] text-primary">
                  {t(tile.titleKey)}
                </h3>
                <p className="mt-2 text-[14px] leading-[20px] text-secondary">{t(tile.descriptionKey)}</p>

                <a
                  href="#produits"
                  className="mt-5 inline-flex h-9 w-fit items-center rounded-[24px] bg-brand px-4 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90"
                >
                  {t(tile.ctaKey)}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
