import { trustStats } from '../data/content'
import { useT } from '../i18n'

export function TrustStrip() {
  const t = useT()

  return (
    <section id="securite" className="relative bg-ink-900">
      <div className="container-content">
        <div className="grid gap-px overflow-hidden rounded-[16px] border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
          {trustStats.map((stat) => (
            <div
              key={stat.labelKey}
              className="group relative flex flex-col bg-ink-850 p-6 transition-colors duration-300 hover:bg-ink-800 sm:p-7"
            >
              <p
                className={`font-semibold tracking-[-0.02em] text-primary ${
                  stat.compact ? 'text-[19px] leading-[24px]' : 'text-[26px] leading-[30px] sm:text-[30px]'
                }`}
              >
                {t(stat.valueKey)}
              </p>
              <p className="mt-2 text-[14px] leading-[20px] font-medium text-brand-light">
                {t(stat.labelKey)}
              </p>
              <p className="mt-3 text-[13px] leading-[19px] text-secondary">{t(stat.detailKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
