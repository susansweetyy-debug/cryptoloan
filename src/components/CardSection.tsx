import { Button } from './ui/Button'
import { CardVisual } from './Mockups'
import { useT } from '../i18n'

export function CardSection() {
  const t = useT()

  return (
    <section id="carte" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <div className="relative overflow-hidden rounded-[20px] border border-white/8 bg-ink-850">
          {/* ambient */}
          <div className="pointer-events-none absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-brand/20 blur-[110px]" />
          <div className="pointer-events-none absolute -right-20 -bottom-32 h-[380px] w-[380px] rounded-full bg-brand-deep/25 blur-[110px]" />

          <div className="relative grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:p-16">
            <div>
              <h2 className="text-balance text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
                {t('home.card.title')}
              </h2>
              <p className="mt-4 max-w-[440px] text-[16px] leading-[24px] text-secondary sm:text-[18px]">
                {t('home.card.subtitle')}
              </p>
              <div className="mt-8">
                <Button href="#carte" size="lg" variant="outline">
                  {t('home.card.cta')}
                </Button>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[380px] pr-6 pb-6 pt-6">
                <div className="relative aspect-[1.6/1]">
                  <div className="absolute inset-0 translate-x-5 -translate-y-1 rotate-[7deg] rounded-[16px] bg-[linear-gradient(135deg,#1E2A4D,#010118)]" />
                  <div className="absolute inset-0 translate-x-2.5 -translate-y-0.5 rotate-[3.5deg] rounded-[16px] bg-[linear-gradient(135deg,#14365A,#00254F)]" />
                  <CardVisual className="relative -rotate-[1.5deg]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
