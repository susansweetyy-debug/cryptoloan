import { useT } from '../../i18n'

const steps = [
  {
    n: '01',
    titleKey: 'loan.steps.1.title',
    descriptionKey: 'loan.steps.1.description',
    metaKey: 'loan.steps.1.meta',
  },
  {
    n: '02',
    titleKey: 'loan.steps.2.title',
    descriptionKey: 'loan.steps.2.description',
    metaKey: 'loan.steps.2.meta',
  },
  {
    n: '03',
    titleKey: 'loan.steps.3.title',
    descriptionKey: 'loan.steps.3.description',
    metaKey: 'loan.steps.3.meta',
  },
  {
    n: '04',
    titleKey: 'loan.steps.4.title',
    descriptionKey: 'loan.steps.4.description',
    metaKey: 'loan.steps.4.meta',
  },
]

export function LoanSteps() {
  const t = useT()

  return (
    <section id="pretapes" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-balance max-w-[560px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
            {t('loan.steps.title')}
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[22px] text-secondary">
            {t('loan.steps.intro')}
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.n}
              className="group relative overflow-hidden rounded-[16px] border border-white/8 bg-ink-850 p-6 transition-colors hover:bg-ink-800"
            >
              <span className="text-[13px] font-semibold tracking-[0.6px] text-brand-light">
                {step.n}
              </span>
              <h3 className="mt-3 text-[19px] leading-[25px] font-semibold tracking-[-0.02em] text-primary">
                {t(step.titleKey)}
              </h3>
              <p className="mt-2 text-[14px] leading-[20px] text-secondary">
                {t(step.descriptionKey)}
              </p>
              <p className="mt-5 inline-flex rounded-[20px] border border-white/10 px-3 py-1 text-[12px] font-medium text-muted">
                {t(step.metaKey)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
