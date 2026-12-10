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
    label: 'Marchés',
    href: '/#marches',
    columns: [
      {
        heading: 'Cryptos',
        links: [
          { label: 'Toutes les monnaies', href: '/#marches' },
          { label: 'Paniers', href: '/#produits' },
          { label: 'Earn', href: '/#produits' },
          { label: 'Staking', href: '/#produits' },
          { label: 'Prêt crypto', href: '/pret' },
        ],
      },
      {
        icon: 'app',
        title: 'Application Cryptoloan',
        subtitle: 'Pour les utilisateurs du quotidien',
        cta: { label: 'Commencer', href: '/#telecharger' },
        links: [
          { label: 'Cryptos', href: '/#marches' },
          { label: 'Carte Cryptoloan', href: '/#carte' },
          { label: 'Level Up', href: '/#levelup' },
        ],
      },
      {
        heading: 'Services financiers',
        links: [
          { label: 'Prêt crypto', href: '/pret' },
          { label: 'Prêt instantané', href: '/pret' },
          { label: 'Cash Yield', href: '/#produits' },
        ],
      },
    ],
  },
  {
    label: 'Particuliers',
    columns: [
      {
        heading: 'Produits',
        links: [
          { label: 'Acheter des cryptos', href: '/#marches' },
          { label: 'Emprunter contre mes cryptos', href: '/pret' },
          { label: 'Gagner des récompenses', href: '/#produits' },
          { label: 'Carte Cryptoloan', href: '/#carte' },
        ],
      },
      {
        heading: 'Ressources',
        links: [
          { label: 'Comment emprunter', href: '/pret#pretapes' },
          { label: 'Taux et conditions', href: '/pret#taux' },
          { label: 'Niveau de sécurité', href: '/#securite' },
        ],
      },
    ],
  },
  {
    label: 'Entreprises',
    columns: [
      {
        heading: 'Pour les entreprises',
        links: [
          { label: 'Prêt sur actifs crypto', href: '/pret' },
          { label: 'Règlement marchand', href: '/#partenaires' },
          { label: 'Partenaires', href: '/#partenaires' },
        ],
      },
      {
        heading: 'Développeurs',
        links: [
          { label: 'API Cryptoloan', href: '/#faq' },
          { label: 'Documentation', href: '/#faq' },
        ],
      },
    ],
  },
  {
    label: 'Découvrir',
    columns: [
      {
        heading: 'Apprendre',
        links: [
          { label: 'Learn', href: '/#decouvrir' },
          { label: 'Université', href: '/#faq' },
          { label: 'Recherche', href: '/#faq' },
        ],
      },
      {
        heading: 'Cryptoloan',
        links: [
          { label: 'À propos de nous', href: '/#partenaires' },
          { label: 'Actualités', href: '/#partenaires' },
          { label: 'Sécurité', href: '/#securite' },
        ],
      },
    ],
  },
  { label: 'Prêt crypto', href: '/pret' },
  { label: 'Jeux', href: '/jeux' },
]

export type Faq = {
  question: string
  answer: string[]
}

export const faqs: Faq[] = [
  {
    question: 'Qu’est-ce qu’une cryptomonnaie ?',
    answer: [
      'Les cryptomonnaies sont des monnaies numériques fondées sur une technologie de registre distribué appelée blockchain, et sur la cryptographie pour en assurer la sécurité. Elles sont décentralisées et fonctionnent indépendamment d’une banque centrale.',
      'Contrairement aux monnaies traditionnelles, elles ne sont garanties ni par un bien matériel ni par un gouvernement : leur valeur est déterminée par l’offre et la demande du marché.',
    ],
  },
  {
    question: 'Comment obtenir un prêt crypto chez Cryptoloan ?',
    answer: [
      'Connectez votre wallet ou créez un compte Cryptoloan — aucun justificatif, aucun dossier bancaire.',
      'Déposez vos cryptos sur votre compte Cryptoloan — la garde reste entièrement sous votre contrôle.',
      'Sélectionnez le montant et la durée de votre emprunt dans l’application : le taux et les mensualités sont affichés avant toute confirmation.',
      'Validez le transfert de collatéral. Les fonds partent en stablecoins ou en crypto vers votre wallet, en général sous 24 heures.',
    ],
  },
  {
    question: 'Quels sont les taux et les frais ?',
    answer: [
      'Le taux dépend de la cryptomonnaie de collatéral, du montant et de la durée choisis. Il est affiché de façon transparente avant la signature, sans frais cachés.',
      'Seuls les frais de réseau et de retrait s’appliquent. Aucun frais de dossier ni pénalité de remboursement anticipé.',
    ],
  },
  {
    question: 'Puis-je rembourser mon prêt par anticipation ?',
    answer: [
      'Oui. Le remboursement anticipé est possible à tout moment et ne donne lieu à aucune pénalité.',
      'Nous appliquons un calcul à intérêts simples : le coût total du crédit est connu dès la signature et ne change pas.',
    ],
  },
  {
    question: 'Que se passe-t-il si le cours de ma cryptomonnaie baisse ?',
    answer: [
      'Un mécanisme de garantie automatique est déclenché lorsqu’une position atteint son seuil de liquidation. Le collatéral est alors converti pour rembourser une partie de la dette.',
      'Pour limiter ce risque, Cryptoloan impose un ratio de garantie initial supérieur et envoie des alertes avant le seuil. Vous pouvez à tout moment ajouter du collatéral ou liquider votre position.',
    ],
  },
  {
    question: 'Mes cryptos sont-elles en sécurité ?',
    answer: [
      'Cryptoloan applique une architecture de garde robuste, un chiffrement de bout en bout et une surveillance permanente des comptes.',
      'Les autorisations de retrait sont séparées des clés de signature, et chaque connexion sensible est protégée par une authentification multifacteur.',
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
    value: '150 M+',
    label: 'd’utilisateurs dans le monde',
    detail: 'Une communauté de plus de 150 millions de détenteurs et de traders.',
    compact: false,
  },
  {
    value: '2016',
    label: 'la plateforme de confiance des cryptos depuis 2016',
    detail: 'Plus de dix ans d’une expérience de la garde et du marché crypto.',
    compact: false,
  },
  {
    value: '24/7',
    label: 'des marchés crypto ouverts en continu',
    detail: 'Aucune place de cotation qui ferme ses guichets, aucun créneau de clôture.',
    compact: false,
  },
  {
    value: '0 USDC',
    label: 'de frais sur vos transferts crypto',
    detail: 'Stablecoins et cryptos transférés en quelques secondes, 24 h/24 et 7 j/7.',
    compact: false,
  },
]
