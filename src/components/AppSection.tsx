import { Button } from './ui/Button'
import { PhoneMockup } from './Mockups'

const features = [
  {
    title: 'BTC, ETH, CRO et plus de 400 cryptomonnaies',
    description: 'Achetez, vendez et échangez en crypto, spot et stablecoins',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <circle cx="12" cy="12" r="9" />
        <path d="M9 8h4a2 2 0 0 1 0 4H9h5a2 2 0 0 1 0 4H9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Programme de Protection du Compte',
    description: 'Jusqu’à 250 000 USDC en cas de transactions non autorisées',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <path d="M12 3 20 6.4V12c0 4.8-3.4 8.7-8 10-4.6-1.3-8-5.2-8-10V6.4L12 3Z" strokeLinejoin="round" />
        <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Frais de transaction très faibles',
    description: 'Lors de l’achat de crypto par carte de débit/crédit',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'La sécurité avant tout',
    description: 'Garde auto-conservée, 2FA, transactions signées on-chain',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
      </svg>
    ),
  },
]

export function AppSection() {
  return (
    <section id="application" className="relative bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-20">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
              Application Cryptoloan
            </p>
            <h2 className="text-balance mt-3 max-w-[560px] text-[30px] leading-[1.15] font-semibold tracking-[-0.03em] text-primary sm:text-[42px]">
              Votre parcours crypto commence ici
            </h2>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[24px] text-secondary sm:text-[18px]">
              Achetez, vendez et échangez facilement, avec des tarifs très faibles.
            </p>

            <div className="mt-10 space-y-7">
              {features.map((f) => (
                <div key={f.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-ink-800 text-brand-light">
                    {f.icon}
                  </span>
                  <div>
                    <p className="text-[16px] leading-[22px] font-semibold text-primary">{f.title}</p>
                    <p className="mt-1 text-[14px] leading-[20px] text-secondary">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <Button href="#telecharger" size="lg">
                Téléchargez l&apos;app
              </Button>
            </div>
          </div>

          <div className="hidden justify-center lg:flex">
            <PhoneMockup className="animate-float" />
          </div>
        </div>
      </div>
    </section>
  )
}
