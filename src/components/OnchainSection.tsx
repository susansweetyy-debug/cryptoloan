import { Button } from './ui/Button'
import { PhoneMockup } from './Mockups'

const onchainFeatures = [
  {
    title: 'Auto-Conservation complète',
    description: 'Gardez le contrôle total de vos clés privées et de vos actifs',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <path d="M12 3 20 6.4V12c0 4.8-3.4 8.7-8 10-4.6-1.3-8-5.2-8-10V6.4L12 3Z" strokeLinejoin="round" />
        <path d="M9 12h6M12 9v6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Accès multichaîne',
    description: 'Connectez-vous et interagissez facilement sur plusieurs blockchains',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <circle cx="6" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <path d="M9 6h5a4 4 0 0 1 0 8H8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Intégration DeFi',
    description: 'Accédez à des centaines de DApps et de protocoles au même endroit',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
]

export function OnchainSection() {
  return (
    <section id="onchain" className="relative overflow-hidden bg-cloud py-16 sm:py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-white/70 to-transparent" />

      <div className="container-content relative">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-[14px] font-medium text-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-gradient-to-br from-brand-light to-brand-deep">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="h-4 w-4">
                <path d="M12 3 20 6.4V12c0 4.8-3.4 8.7-8 10-4.6-1.3-8-5.2-8-10V6.4L12 3Z" strokeLinejoin="round" />
              </svg>
            </span>
            Onchain Wallet
          </p>

          <h2 className="text-balance mx-auto mt-5 max-w-[720px] text-[32px] leading-[1.12] font-semibold tracking-[-0.035em] text-navy-900 sm:text-[46px] lg:text-[56px]">
            Votre accès onchain de confiance
          </h2>
          <p className="text-balance mx-auto mt-4 max-w-[560px] text-[17px] leading-[26px] text-muted sm:text-[20px]">
            Prenez le contrôle total de vos crypto et gérez vos actifs en toute sécurité
          </p>
        </div>

        <div className="mt-12 flex justify-center">
          <PhoneMockup />
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {onchainFeatures.map((f) => (
            <div
              key={f.title}
              className="rounded-[16px] border border-navy-900/8 bg-white/70 p-6 backdrop-blur-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-navy-900 text-brand-light">
                {f.icon}
              </span>
              <h3 className="mt-4 text-[17px] leading-[22px] font-semibold text-navy-900">
                {f.title}
              </h3>
              <p className="mt-1.5 text-[14px] leading-[20px] text-muted">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
          <Button href="#telecharger" size="lg">
            Obtenir Onchain Wallet
          </Button>
          <p className="text-[13px] text-muted">
            Choisissez votre mode d&apos;accès : depuis l&apos;app mobile ou via l&apos;extension de
            navigateur
          </p>
        </div>

        <p className="mx-auto mt-12 max-w-[820px] text-center text-[12px] leading-[18px] text-muted/80">
          Le Portefeuille Onchain est un produit distinct et n&apos;est pas régi par le Règlement
          (UE) 2023/1114 sur les marchés de crypto-actifs (« MiCA »), tel qu&apos;appliqué à
          Malte par le Markets in Crypto Assets Act.
        </p>
      </div>
    </section>
  )
}
