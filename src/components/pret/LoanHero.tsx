import { LoanSimulator } from './LoanSimulator'
import { Button } from '../ui/Button'
import { LOAN_LIMITS } from '../../data/loan'
import { formatUsdc } from '../../lib/format'

export function LoanHero() {
  return (
    <section className="relative overflow-hidden bg-ink-900">
      <div className="glow-hero pointer-events-none absolute inset-0" />

      <div className="container-content relative pt-14 pb-10 sm:pt-20">
        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
            Prêt crypto
          </p>
          <h1 className="text-balance mx-auto mt-4 max-w-[860px] text-[36px] leading-[1.08] font-semibold tracking-[-0.035em] text-primary sm:text-[56px] lg:text-[64px]">
            Simulez un prêt garanti par vos cryptos
          </h1>
          <p className="text-balance mx-auto mt-5 max-w-[720px] text-[17px] leading-[26px] text-secondary sm:text-[21px] sm:leading-[30px]">
            Estimez un prêt de {formatUsdc(LOAN_LIMITS.minAmountUsdc)} à{' '}
            {formatUsdc(LOAN_LIMITS.maxAmountUsdc)} sur {LOAN_LIMITS.minMonths} à{' '}
            {LOAN_LIMITS.maxMonths} mois. Les conditions finales dépendent de l’examen de votre demande.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {[
              'Simulation avant demande',
              'Garantie requise affichée',
              'Risque de liquidation visible',
              'Demande examinée par l’équipe',
            ].map((item) => (
              <span key={item} className="flex items-center gap-2 text-[14px] text-secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="#00A68C" strokeWidth="2.5" className="h-4 w-4 shrink-0">
                  <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <LoanSimulator />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="#pretapes" variant="outline" size="md">
            Comment ça marche
          </Button>
          <Button href="#taux" variant="ghost" size="md">
            Voir la grille de taux
          </Button>
        </div>
      </div>
    </section>
  )
}
