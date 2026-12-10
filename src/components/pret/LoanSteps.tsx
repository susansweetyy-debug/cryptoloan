const steps = [
  {
    n: '01',
    title: 'Connectez votre wallet',
    description:
      'Une adresse, un wallet. Ni justificatif de revenus, ni dossier bancaire, ni courtier.',
    meta: '2 min',
  },
  {
    n: '02',
    title: 'Déposez vos cryptos',
    description:
      'BTC, ETH, SOL, CRO, USDC ou USDT. La garde reste votre choix : auto-conservation dans votre wallet, ou dépôt sur un compte Cryptoloan isolé.',
    meta: 'Immédiat',
  },
  {
    n: '03',
    title: 'Choisissez montant et durée',
    description:
      'Taux, mensualité et seuil de liquidation affichés avant toute confirmation. Vous savez exactement ce que vous payez.',
    meta: 'Sans engagement',
  },
  {
    n: '04',
    title: 'Recevez vos fonds',
    description:
      'Stablecoins ou crypto envoyés on-chain vers votre wallet, en général sous 24 heures.',
    meta: '24 h',
  },
]

export function LoanSteps() {
  return (
    <section id="pretapes" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-balance max-w-[560px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
            Quatre étapes, pas une de plus
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[22px] text-secondary">
            Le parcours est volontairement court : un wallet, un collatéral, un transfert. Pas de
            courtier, pas de dossier, pas d&apos;attente inutile.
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
