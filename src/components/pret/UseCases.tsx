import { useT } from '../../i18n'

const useCases = [
  {
    titleKey: 'loan.useCases.consolidate.title',
    descriptionKey: 'loan.useCases.consolidate.description',
    art: 'consolidate',
  },
  {
    titleKey: 'loan.useCases.car.title',
    descriptionKey: 'loan.useCases.car.description',
    art: 'car',
  },
  {
    titleKey: 'loan.useCases.emergency.title',
    descriptionKey: 'loan.useCases.emergency.description',
    art: 'emergency',
  },
  {
    titleKey: 'loan.useCases.works.title',
    descriptionKey: 'loan.useCases.works.description',
    art: 'works',
  },
  {
    titleKey: 'loan.useCases.life.title',
    descriptionKey: 'loan.useCases.life.description',
    art: 'life',
  },
  {
    titleKey: 'loan.useCases.medical.title',
    descriptionKey: 'loan.useCases.medical.description',
    art: 'medical',
  },
]

const artIcons: Record<string, string> = {
  consolidate: 'M4 9h16M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm3 8h8',
  car: 'M5 16h14M6.5 16v2M17.5 16v2M4 12l1.8-5A2 2 0 0 1 7.7 6h8.6a2 2 0 0 1 1.9 1.4L20 12v4H4v-4Zm2 0h12',
  emergency: 'M12 3v18M5.5 7.5 18.5 16.5M18.5 7.5 5.5 16.5',
  works: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6',
  life: 'M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z',
  medical: 'M12 6v12M6 12h12M4 4h16v16H4z',
}

export function UseCases() {
  const t = useT()

  return (
    <section id="motifs" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <h2 className="text-balance mb-10 max-w-[620px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
          {t('loan.useCases.title')}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {useCases.map((uc) => (
            <article
              key={uc.art}
              className="group flex flex-col rounded-[16px] border border-white/8 bg-ink-850 p-6 transition-colors hover:bg-ink-800"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-gradient-to-br from-brand/25 to-brand-deep/10 text-brand-light">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
                  <path d={artIcons[uc.art]} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="mt-4 text-[19px] leading-[25px] font-semibold tracking-[-0.02em] text-primary">
                {t(uc.titleKey)}
              </h3>
              <p className="mt-2 text-[14px] leading-[20px] text-secondary">
                {t(uc.descriptionKey)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
