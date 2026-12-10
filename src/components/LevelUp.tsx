import { Button } from './ui/Button'

export function LevelUp() {
  return (
    <section id="levelup" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <div className="relative overflow-hidden rounded-[20px] border border-white/8 bg-gradient-to-br from-navy-700 via-ink-750 to-ink-850 p-8 sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -top-24 right-[-10%] h-[380px] w-[380px] rounded-full bg-brand/20 blur-[100px]" />

          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[560px]">
              <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
                Level Up
              </p>
              <h2 className="text-balance mt-3 text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
                Abonnez-vous pour profiter de transactions sans frais et d&apos;avantages
                exclusifs
              </h2>
              <p className="mt-4 text-[16px] leading-[24px] text-secondary">
                Un niveau supérieur de récompenses, de rendement et de services, dès le premier
                mois.
              </p>
            </div>

            <div className="shrink-0">
              <Button href="#levelup" size="lg">
                À partir de 3,99 USDT/mois
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
