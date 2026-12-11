import { Button } from '../ui/Button'
import { useT } from '../../i18n'

const pillars = [
  {
    badgeKey: 'loan.security.badge.innovation',
    titleKey: 'loan.security.pillar.deleveraging.title',
    descriptionKey: 'loan.security.pillar.deleveraging.description',
    points: [
      'loan.security.pillar.deleveraging.point.1',
      'loan.security.pillar.deleveraging.point.2',
      'loan.security.pillar.deleveraging.point.3',
    ],
  },
  {
    badgeKey: 'loan.security.badge.innovation',
    titleKey: 'loan.security.pillar.crashInsurance.title',
    descriptionKey: 'loan.security.pillar.crashInsurance.description',
    points: [
      'loan.security.pillar.crashInsurance.point.1',
      'loan.security.pillar.crashInsurance.point.2',
      'loan.security.pillar.crashInsurance.point.3',
    ],
  },
  {
    badgeKey: 'loan.security.badge.innovation',
    titleKey: 'loan.security.pillar.onchainScore.title',
    descriptionKey: 'loan.security.pillar.onchainScore.description',
    points: [
      'loan.security.pillar.onchainScore.point.1',
      'loan.security.pillar.onchainScore.point.2',
      'loan.security.pillar.onchainScore.point.3',
    ],
  },
]

const guarantees = [
  {
    titleKey: 'loan.security.guarantee.multiAsset.title',
    descriptionKey: 'loan.security.guarantee.multiAsset.description',
  },
  {
    titleKey: 'loan.security.guarantee.fairLiquidation.title',
    descriptionKey: 'loan.security.guarantee.fairLiquidation.description',
  },
  {
    titleKey: 'loan.security.guarantee.sponsoredFees.title',
    descriptionKey: 'loan.security.guarantee.sponsoredFees.description',
  },
  {
    titleKey: 'loan.security.guarantee.freeEarlyRepayment.title',
    descriptionKey: 'loan.security.guarantee.freeEarlyRepayment.description',
  },
]

export function CollateralSecurity() {
  const t = useT()

  return (
    <section id="securite-pret" className="relative overflow-hidden bg-ink-850 py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/12 blur-[120px]" />

      <div className="container-content relative">
        <h2 className="text-balance max-w-[680px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
          {t('loan.security.title')}
        </h2>
        <p className="mt-4 max-w-[620px] text-[16px] leading-[24px] text-secondary">
          {t('loan.security.intro')}
        </p>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {pillars.map((p) => (
            <article
              key={p.titleKey}
              className="flex flex-col rounded-[16px] border border-white/8 bg-ink-800 p-7"
            >
              <span className="w-fit rounded-[20px] bg-brand/20 px-3 py-1 text-[11px] font-semibold tracking-[0.4px] text-brand-light uppercase">
                {t(p.badgeKey)}
              </span>
              <h3 className="mt-4 text-[22px] leading-[28px] font-semibold tracking-[-0.02em] text-primary">
                {t(p.titleKey)}
              </h3>
              <p className="mt-3 text-[14px] leading-[21px] text-secondary">
                {t(p.descriptionKey)}
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-white/8 pt-5">
                {p.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-[13px] leading-[19px] text-secondary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#1199FA" strokeWidth="2.5" className="mt-0.5 h-3.5 w-3.5 shrink-0">
                      <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t(point)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-4 grid gap-px overflow-hidden rounded-[16px] border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((g) => (
            <div key={g.titleKey} className="bg-ink-800 p-6">
              <h3 className="text-[16px] leading-[22px] font-semibold text-primary">
                {t(g.titleKey)}
              </h3>
              <p className="mt-2 text-[13px] leading-[19px] text-secondary">
                {t(g.descriptionKey)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button href="/pret/demande" size="lg">
            {t('loan.security.cta.button')}
          </Button>
          <a
            href="#faq"
            className="text-[15px] font-semibold text-brand-light transition-colors hover:text-primary"
          >
            {t('loan.security.cta.link')}
          </a>
        </div>
      </div>
    </section>
  )
}
