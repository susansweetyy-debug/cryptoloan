import { Button } from './ui/Button'
import { LaptopMockup, PhoneMockup } from './Mockups'
import { useAuth } from '../lib/auth'

export function Hero() {
  const { user, loading } = useAuth()

  return (
    <section className="relative overflow-hidden bg-ink-900">
      {/* ambient glow */}
      <div className="glow-hero pointer-events-none absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-900 to-transparent"
      />

      <div className="container-content relative pt-14 sm:pt-20">
        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">Prêt adossé à des cryptos</p>
          <h1 className="text-balance mx-auto mt-4 max-w-[900px] text-[38px] leading-[1.08] font-semibold tracking-[-0.035em] text-primary sm:text-[58px] lg:text-[72px]">
            Obtenez un prêt en USDC avec vos cryptos en garantie
          </h1>

          <p className="text-balance mx-auto mt-5 max-w-[820px] text-[17px] leading-[26px] text-secondary sm:text-[22px] sm:leading-[32px]">
            Déposez une demande de prêt en USDC adossé à vos cryptos, examinée par notre équipe.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="/pret/demande" size="lg" className="bg-gradient-to-r from-brand to-[#3AA9FF]">
              Déposer une demande
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
            {loading ? null : user ? (
              <Button href="/compte" variant="outline" size="lg">
                Mon compte
              </Button>
            ) : (
              <>
                <Button href="/inscription" variant="outline" size="lg">
                  Sign up
                </Button>
                <Button href="/connexion" variant="outline" size="lg">
                  Log in
                </Button>
              </>
            )}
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
