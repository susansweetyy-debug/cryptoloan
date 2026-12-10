import { Button } from './ui/Button'
import { LaptopMockup, PhoneMockup } from './Mockups'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink-900">
      {/* ambient glow */}
      <div className="glow-hero pointer-events-none absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-900 to-transparent"
      />

      <div className="container-content relative pt-14 sm:pt-20">
        <div className="text-center">
          <h1 className="text-balance mx-auto max-w-[900px] text-[38px] leading-[1.08] font-semibold tracking-[-0.035em] text-primary sm:text-[58px] lg:text-[72px]">
            Toutes vos cryptos sur une plateforme de confiance
          </h1>

          <p className="text-balance mx-auto mt-5 max-w-[1200px] text-[17px] leading-[26px] text-secondary sm:text-[22px] sm:leading-[32px] lg:text-[24px]">
            Achetez, vendez et échangez du BTC, de l&apos;ETH, du CRO et plus de 400
            cryptomonnaies, spot et stablecoins
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="#telecharger" size="lg" className="bg-gradient-to-r from-brand to-[#3AA9FF]">
              Commencez maintenant
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
            <Button href="#pret" size="lg" variant="outline" className="max-sm:hidden">
              Emprunter contre mes cryptos
            </Button>
          </div>

          {/* mobile device preview */}
          <div className="mt-12 flex justify-center lg:hidden">
            <PhoneMockup className="animate-float" />
          </div>

          {/* desktop device preview */}
          <div className="mt-14 hidden lg:block">
            <LaptopMockup />
          </div>
        </div>
      </div>

      <div className="relative pb-20 sm:pb-28" />
    </section>
  )
}
