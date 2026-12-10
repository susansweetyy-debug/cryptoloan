import { LoanHero } from '../components/pret/LoanHero'
import { LoanSteps } from '../components/pret/LoanSteps'
import { CollateralSecurity } from '../components/pret/CollateralSecurity'
import { UseCases } from '../components/pret/UseCases'
import { RateTable } from '../components/pret/RateTable'
import { Faq } from '../components/Faq'
import { Button } from '../components/ui/Button'

function FinalCta() {
  return (
    <section id="demande" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <div className="relative overflow-hidden rounded-[20px] border border-white/8 bg-gradient-to-br from-navy-700 via-ink-750 to-ink-850 p-8 sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[380px] rounded-full bg-brand/20 blur-[100px]" />
          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[560px]">
              <h2 className="text-balance text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
                Demandez votre prêt aujourd&apos;hui
              </h2>
              <p className="mt-4 text-[16px] leading-[24px] text-secondary">
                Vos cryptos restent sous votre contrôle. Aucun frais de dossier, aucune pénalité
                de remboursement anticipé, aucun justificatif de revenus.
              </p>
            </div>
            <Button href="/pret/demande" size="lg">
              Commencer ma demande
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LoanPage() {
  return (
    <>
      <LoanHero />
      <LoanSteps />
      <CollateralSecurity />
      <UseCases />
      <RateTable />
      <Faq />
      <FinalCta />
    </>
  )
}
