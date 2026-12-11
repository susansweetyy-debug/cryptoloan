const steps = [
  {
    n: '01',
    title: 'Simulez votre prêt',
    description: 'Choisissez le montant, la durée et l’actif de garantie pour consulter une estimation.',
    meta: 'Simulation indicative',
  },
  {
    n: '02',
    title: 'Envoyez votre demande',
    description: 'Complétez le formulaire en cinq étapes et confirmez avoir 18 ans ou plus.',
    meta: 'Formulaire en ligne',
  },
  {
    n: '03',
    title: 'Attendez la décision',
    description: 'L’équipe peut approuver, refuser ou demander des pièces complémentaires.',
    meta: 'Examen du dossier',
  },
  {
    n: '04',
    title: 'Déposez la garantie',
    description: 'Après approbation, le montant du prêt est bloqué. Vous devez déposer la garantie requise avant de demander le retrait.',
    meta: 'Préalable au retrait',
  },
]

export function LoanSteps() {
  return (
    <section id="pretapes" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-balance max-w-[560px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
            Comment fonctionne une demande
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[22px] text-secondary">
            La simulation donne une estimation. Toute demande est examinée avant approbation et le retrait reste conditionné au dépôt de la garantie.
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
                {step.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[20px] text-secondary">{step.description}</p>
              <p className="mt-5 inline-flex rounded-[20px] border border-white/10 px-3 py-1 text-[12px] font-medium text-muted">
                {step.meta}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
