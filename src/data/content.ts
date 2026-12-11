export type NavChild = {
  label: string
  href: string
  description?: string
}

export type NavColumn = {
  heading?: string
  icon?: 'app' | 'onchain' | 'pay' | 'cronos'
  title?: string
  subtitle?: string
  cta?: { label: string; href: string }
  links?: NavChild[]
}

export type NavItem = {
  label: string
  /** Lien direct pour les entrées sans méga-menu. */
  href?: string
  /** Colonnes du méga-menu. Absent pour un lien direct. */
  columns?: NavColumn[]
}

export const nav: NavItem[] = [
  {
    label: 'Découvrir',
    columns: [
      {
        heading: 'Comprendre le prêt',
        links: [
          { label: 'Comment ça marche', href: '/pret#pretapes' },
          { label: 'Taux et garantie', href: '/pret#taux' },
          { label: 'Questions fréquentes', href: '/#faq' },
        ],
      },
      {
        heading: 'Cryptoloan',
        links: [
          { label: 'Déposer une demande', href: '/pret/demande' },
        ],
      },
    ],
  },
  { label: 'Prêt crypto', href: '/pret/demande' },
  { label: 'Jeux', href: '/jeux' },
]

export type Faq = {
  question: string
  answer: string[]
}

export const faqs: Faq[] = [
  {
    question: 'Comment fonctionne un prêt adossé à des cryptos ?',
    answer: [
      'Vous déposez une demande en indiquant le montant souhaité, la durée et l’actif envisagé comme garantie. L’équipe examine votre dossier et vous communique les conditions applicables.',
      'La garantie est immobilisée pour couvrir le prêt. Elle ne constitue pas un frais et reste soumise au risque de variation de valeur et de liquidation.',
    ],
  },
  {
    question: 'Comment obtenir un prêt crypto chez Cryptoloan ?',
    answer: [
      'Remplissez les cinq étapes du formulaire : montant, durée, collatéral, objet facultatif et récapitulatif. Une confirmation de majorité est demandée.',
      'L’équipe examine le dossier et peut l’approuver, le refuser ou demander des pièces complémentaires.',
      'Après approbation, le montant du prêt est crédité mais reste bloqué. Vous devez ensuite déposer la garantie requise avant de pouvoir demander son retrait.',
    ],
  },
  {
    question: 'Quels sont les taux et les frais ?',
    answer: [
      'Le taux varie selon l’actif de garantie et la durée. Les conditions applicables, les intérêts et les frais éventuels sont confirmés après examen du dossier.',
    ],
  },
  {
    question: 'Que se passe-t-il si la valeur de la garantie baisse ?',
    answer: [
      'La valeur de la garantie peut varier. Si le seuil de liquidation applicable est atteint, la garantie peut être liquidée.',
      'Les prix affichés sont indicatifs et une évolution rapide du marché peut modifier le risque réel.',
    ],
  },
  {
    question: 'Quels actifs et montants puis-je demander ?',
    answer: [
      'Les actifs de garantie proposés sont BTC, ETH, SOL, CRO, USDC et USDT. Les demandes vont de 1 000 à 250 000 USDC sur 6 à 36 mois.',
      'L’éligibilité et les conditions finales restent soumises à l’examen de la demande.',
    ],
  },
]

export type ProductTile = {
  title: string
  description: string
  cta: string
  art: 'baskets' | 'earn' | 'staking' | 'pay'
}

export const productTiles: ProductTile[] = [
  {
    title: 'Paniers',
    description: 'Diversifiez votre portefeuille rapidement et simplement',
    cta: 'Explorez vos paniers',
    art: 'baskets',
  },
  {
    title: 'Earn',
    description: 'Faites travailler vos cryptos inactives et générez des récompenses',
    cta: 'Commencez à gagner',
    art: 'earn',
  },
  {
    title: 'Bloquez vos actifs',
    description: 'Recevez des récompenses en renforçant la sécurité de votre blockchain préférée',
    cta: 'Bloquez maintenant',
    art: 'staking',
  },
  {
    title: 'Pay',
    description: 'Payez en crypto dans plus de 300 000 commerces dans le monde',
    cta: 'Découvrez Pay',
    art: 'pay',
  },
]

export type DiscoverTile = {
  title: string
  description: string
  art: 'learn' | 'security' | 'ai'
}

export const discoverTiles: DiscoverTile[] = [
  {
    title: 'Apprendre',
    description: 'Apprenez les bases et développez vos connaissances crypto',
    art: 'learn',
  },
  {
    title: 'Sécurité',
    description: 'Garde auto-conservée, 2FA et transactions signées on-chain',
    art: 'security',
  },
  {
    title: 'Trading IA',
    description: 'Exploitez l’analyse basée sur l’IA pour exécuter des trades plus intelligents et plus rapides',
    art: 'ai',
  },
]

export const trustStats = [
  {
    value: '6 actifs',
    label: 'acceptés comme garantie',
    detail: 'BTC, ETH, SOL, CRO, USDC et USDT.',
    compact: false,
  },
  {
    value: '1 000–250 000',
    label: 'USDC par demande',
    detail: 'Le montant demandé reste soumis à l’examen du dossier.',
    compact: false,
  },
  {
    value: '6–36 mois',
    label: 'durées proposées',
    detail: 'Les durées proposées sont confirmées lors de l’examen de votre demande.',
    compact: false,
  },
  {
    value: 'APR + garantie',
    label: 'communiqués après examen',
    detail: 'Les intérêts, la garantie requise et les conditions du prêt sont communiqués après examen.',
    compact: false,
  },
]
