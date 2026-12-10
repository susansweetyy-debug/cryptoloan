import { Button } from '../ui/Button'

const pillars = [
  {
    badge: 'Innovation',
    title: 'Auto-garantie',
    description:
      'Quand le ratio de garantie dépasse votre cible, Cryptoloan revendique automatiquement la part de collatéral nécessaire pour revenir en dessous — sans attendre une liquidation. Vous choisissez l’actif à liquider, ou vous confiez le choix à l’algorithme.',
    points: [
      'Ajustement au niveau de LTV cible, pas à la baisse',
      'Aucune liquidation complète sur un simple bruit de marché',
      'Historique complet de chaque revendication',
    ],
  },
  {
    badge: 'Innovation',
    title: 'Assurance flash crash',
    description:
      'Une liquidation provoquée par un effondrement brutal du marché peut être couverte par une assurance optionnelle. Vous payez une prime mensuelle de 0,1 % ; en cas de crash supérieur à 20 % en moins de 24 h, la perte au-delà de votre seuil est indemnisée.',
    points: [
      'Prime mensuelle de 0,1 % du capital emprunté',
      'Déclenchement mesuré sur le prix de référence',
      'Option activable et résiliable à tout moment',
    ],
  },
  {
    badge: 'Innovation',
    title: 'Score on-chain',
    description:
      'Pas de justificatif de revenus, pas de fiche de paie : votre éligibilité est calculée à partir de l’historique de votre portefeuille — ancienneté, diversité, comportement de remboursement, ancienneté des adresses utilisées.',
    points: [
      'Score public, expliqué ligne par ligne',
      'Contestable et recalculé à chaque nouvelle transaction',
      'Aucune donnée personnelle revendue',
    ],
  },
]

const guarantees = [
  {
    title: 'Collatéral multi-actifs',
    description:
      'Un panier BTC + ETH + USDC est valorisé actif par actif. Le LTV du panier ne suit pas la moyenne des actifs mais leur volatilité pondérée — un collatéral diversifié vaut réellement plus de crédit.',
  },
  {
    title: 'Liquidations au plus juste',
    description:
      'Avant toute vente forcée, le moteur tente l’ajustement automatique, puis la vente minimale nécessaire. L’algorithme de liquidation est public et vérifiable.',
  },
  {
    title: 'Frais réseau sponsorisés',
    description:
      'Les frais de gas sont payés par Cryptoloan, et peuvent être réglés dans n’importe quel token détenu sur votre compte.',
  },
  {
    title: 'Remboursement anticipé libre',
    description:
      'Remboursez quand vous voulez, en totalité ou partiellement. Aucune pénalité, aucun frais de sortie.',
  },
]

export function CollateralSecurity() {
  return (
    <section id="securite-pret" className="relative overflow-hidden bg-ink-850 py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/12 blur-[120px]" />

      <div className="container-content relative">
        <h2 className="text-balance max-w-[680px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
          Le risque crypto se pilote, il ne se subit pas
        </h2>
        <p className="mt-4 max-w-[620px] text-[16px] leading-[24px] text-secondary">
          Le prêt adossé à des cryptos n&apos;a de sens que si le risque de marché est outillé.
          Trois mécanismes, un algorithme de liquidation public.
        </p>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {pillars.map((p) => (
            <article
              key={p.title}
              className="flex flex-col rounded-[16px] border border-white/8 bg-ink-800 p-7"
            >
              <span className="w-fit rounded-[20px] bg-brand/20 px-3 py-1 text-[11px] font-semibold tracking-[0.4px] text-brand-light uppercase">
                {p.badge}
              </span>
              <h3 className="mt-4 text-[22px] leading-[28px] font-semibold tracking-[-0.02em] text-primary">
                {p.title}
              </h3>
              <p className="mt-3 text-[14px] leading-[21px] text-secondary">{p.description}</p>
              <ul className="mt-5 space-y-2.5 border-t border-white/8 pt-5">
                {p.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-[13px] leading-[19px] text-secondary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#1199FA" strokeWidth="2.5" className="mt-0.5 h-3.5 w-3.5 shrink-0">
                      <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-4 grid gap-px overflow-hidden rounded-[16px] border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((g) => (
            <div key={g.title} className="bg-ink-800 p-6">
              <h3 className="text-[16px] leading-[22px] font-semibold text-primary">{g.title}</h3>
              <p className="mt-2 text-[13px] leading-[19px] text-secondary">{g.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button href="/pret/demande" size="lg">
            Ouvrir ma demande
          </Button>
          <a
            href="#faq"
            className="text-[15px] font-semibold text-brand-light transition-colors hover:text-primary"
          >
            Comprendre le risque de liquidation
          </a>
        </div>
      </div>
    </section>
  )
}
