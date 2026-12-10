import { useState } from 'react'

type Group = {
  title: string
  links: string[]
}

const groups: Group[] = [
  {
    title: 'Produits',
    links: [
      'Prêt crypto',
      'Prêt instantané',
      'Earn',
      'Staking',
      'Paniers',
      'Carte Cryptoloan',
      'Level Up',
      'Onchain Wallet',
    ],
  },
  {
    title: 'Marchés',
    links: ['Toutes les monnaies', 'Top movers', 'Tendances', 'Pairs disponibles'],
  },
  {
    title: 'Particuliers',
    links: [
      'Acheter des cryptos',
      'Emprunter',
      'Gagner des récompenses',
      'Carte de paiement',
      'Jeux Cryptoloan Heat',
    ],
  },
  {
    title: 'Entreprises',
    links: ['Prêt sur actifs crypto', 'Règlement marchand', 'Partenaires', 'Institutions'],
  },
  {
    title: 'Développeurs',
    links: ['API Cryptoloan', 'Documentation', 'Statut', 'Sandbox'],
  },
  {
    title: 'Ressources',
    links: ['Learn', 'Université', 'Centre d’aide', 'Blog', 'Comment emprunter', 'Taux et conditions'],
  },
  {
    title: 'Société',
    links: ['À propos de nous', 'Carrières', 'Presse', 'Impact'],
  },
  {
    title: 'Mises à jour',
    links: ['Actualités des produits', 'Actualités de la société', 'Événements'],
  },
]

export function Footer() {
  const [openGroups, setOpenGroups] = useState<string[]>([])

  const toggle = (title: string) =>
    setOpenGroups((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title],
    )

  return (
    <footer className="bg-ink-900 pt-16 sm:pt-20">
      <div className="container-content">
        {/* locale selector */}
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-secondary">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
          </svg>
          <span className="text-[15px] font-medium text-primary">Français</span>
          <span className="mx-1 h-4 w-px bg-white/15" />
          <span className="text-[15px] font-medium text-secondary">USD</span>
        </div>

        <div className="mt-8 h-px w-full bg-white/8" />

        {/* link groups */}
        <div className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-2 sm:py-10 lg:grid-cols-4">
          {groups.map((group) => {
            const isOpen = openGroups.includes(group.title)
            return (
              <div key={group.title} className="border-b border-white/6 py-3 sm:border-0 sm:py-0">
                <button
                  onClick={() => toggle(group.title)}
                  className="flex w-full items-center justify-between text-left lg:pointer-events-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-[15px] font-semibold text-primary">{group.title}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center text-secondary transition-transform duration-300 lg:hidden ${
                      isOpen ? 'rotate-45' : ''
                    }`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
                <ul
                  className={`mt-4 space-y-2.5 lg:mt-4 lg:block ${
                    isOpen ? 'max-lg:block' : 'max-lg:hidden'
                  }`}
                >
                  {group.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-[14px] text-secondary transition-colors hover:text-primary"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {/* tagline */}
        <p className="text-[15px] font-semibold tracking-[-0.01em] text-secondary">
          Cryptocurrency in Every Wallet<span className="align-super text-[9px]">™</span>
        </p>

        {/* legal */}
        <div className="mt-8 border-t border-white/8 py-8">
          <p className="text-[13px] leading-5 text-muted">
            Copyright © 2018 – 2026 Cryptoloan. Tous droits réservés.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {[
              'Conditions générales',
              'Avis de confidentialité',
              'Frais & Limites',
              'Statut',
              'Préférences de cookies',
            ].map((link) => (
              <a
                key={link}
                href="#"
                className="text-[13px] text-muted underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {link}
              </a>
            ))}
          </div>
          {/*
            Bloc mentions légales volontairement masqué : l'identité de l'établissement
            (raison sociale, siège, n° d'immatriculation, directeur de publication)
            n'est pas encore arrêtée. À réinsérer ici, avec le texte réglementaire,
            dès que ces informations sont disponibles.
          */}
        </div>
      </div>
    </footer>
  )
}
