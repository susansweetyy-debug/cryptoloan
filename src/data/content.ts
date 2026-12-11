export type NavChild = {
  labelKey: string
  href: string
  descriptionKey?: string
}

export type NavColumn = {
  headingKey?: string
  icon?: 'app' | 'onchain' | 'pay' | 'cronos'
  titleKey?: string
  subtitleKey?: string
  cta?: { labelKey: string; href: string }
  links?: NavChild[]
}

export type NavItem = {
  labelKey: string
  /** Lien direct pour les entrées sans méga-menu. */
  href?: string
  /** Colonnes du méga-menu. Absent pour un lien direct. */
  columns?: NavColumn[]
}

export const nav: NavItem[] = [
  {
    labelKey: 'nav.discover',
    columns: [
      {
        headingKey: 'nav.discover.heading',
        links: [
          { labelKey: 'nav.discover.how', href: '/pret#pretapes' },
          { labelKey: 'nav.discover.rates', href: '/pret#taux' },
          { labelKey: 'nav.discover.faq', href: '/pret#faq' },
        ],
      },
      {
        headingKey: 'nav.discover.brand',
        links: [{ labelKey: 'nav.discover.apply', href: '/pret/demande' }],
      },
    ],
  },
  { labelKey: 'nav.loan', href: '/pret/demande' },
  { labelKey: 'nav.games', href: '/jeux' },
]

export type Faq = {
  questionKey: string
  answerKeys: string[]
}

export const faqs: Faq[] = [
  {
    questionKey: 'home.faq.1.q',
    answerKeys: ['home.faq.1.a1', 'home.faq.1.a2'],
  },
  {
    questionKey: 'home.faq.2.q',
    answerKeys: ['home.faq.2.a1', 'home.faq.2.a2', 'home.faq.2.a3'],
  },
  {
    questionKey: 'home.faq.3.q',
    answerKeys: ['home.faq.3.a1'],
  },
  {
    questionKey: 'home.faq.4.q',
    answerKeys: ['home.faq.4.a1', 'home.faq.4.a2'],
  },
  {
    questionKey: 'home.faq.5.q',
    answerKeys: ['home.faq.5.a1', 'home.faq.5.a2'],
  },
]

export type ProductTile = {
  titleKey: string
  descriptionKey: string
  ctaKey: string
  art: 'baskets' | 'earn' | 'staking' | 'pay'
}

export const productTiles: ProductTile[] = [
  {
    titleKey: 'home.tile.baskets.title',
    descriptionKey: 'home.tile.baskets.desc',
    ctaKey: 'home.tile.baskets.cta',
    art: 'baskets',
  },
  {
    titleKey: 'home.tile.earn.title',
    descriptionKey: 'home.tile.earn.desc',
    ctaKey: 'home.tile.earn.cta',
    art: 'earn',
  },
  {
    titleKey: 'home.tile.staking.title',
    descriptionKey: 'home.tile.staking.desc',
    ctaKey: 'home.tile.staking.cta',
    art: 'staking',
  },
  {
    titleKey: 'home.tile.pay.title',
    descriptionKey: 'home.tile.pay.desc',
    ctaKey: 'home.tile.pay.cta',
    art: 'pay',
  },
]

export type DiscoverTile = {
  titleKey: string
  descriptionKey: string
  art: 'learn' | 'security' | 'ai'
}

export const discoverTiles: DiscoverTile[] = [
  {
    titleKey: 'home.tile.learn.title',
    descriptionKey: 'home.tile.learn.desc',
    art: 'learn',
  },
  {
    titleKey: 'home.tile.security.title',
    descriptionKey: 'home.tile.security.desc',
    art: 'security',
  },
  {
    titleKey: 'home.tile.ai.title',
    descriptionKey: 'home.tile.ai.desc',
    art: 'ai',
  },
]

export const trustStats = [
  {
    valueKey: 'home.trust.1.value',
    labelKey: 'home.trust.1.label',
    detailKey: 'home.trust.1.detail',
    compact: false,
  },
  {
    valueKey: 'home.trust.2.value',
    labelKey: 'home.trust.2.label',
    detailKey: 'home.trust.2.detail',
    compact: false,
  },
  {
    valueKey: 'home.trust.3.value',
    labelKey: 'home.trust.3.label',
    detailKey: 'home.trust.3.detail',
    compact: false,
  },
  {
    valueKey: 'home.trust.4.value',
    labelKey: 'home.trust.4.label',
    detailKey: 'home.trust.4.detail',
    compact: false,
  },
]
