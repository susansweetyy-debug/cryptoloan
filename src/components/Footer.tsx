import { useState } from 'react'

const groups = [
  {
    title: 'Prêt',
    links: [
      { label: 'Simuler un prêt', href: '/pret' },
      { label: 'Déposer une demande', href: '/pret/demande' },
      { label: 'Taux et garantie', href: '/pret#taux' },
      { label: 'Créer un compte', href: '/inscription' },
    ],
  },
  {
    title: 'Comprendre',
    links: [
      { label: 'Comment ça marche', href: '/pret#pretapes' },
      { label: 'Questions fréquentes', href: '/#faq' },
    ],
  },
  {
    title: 'Cryptoloan',
    links: [
      { label: 'Accueil', href: '/' },
      { label: 'Jeux', href: '/jeux' },
    ],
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
        <div className="flex items-center gap-2 text-[14px] font-medium text-secondary">
          <span>Français</span>
          <span className="h-4 w-px bg-white/15" />
          <span>USDC</span>
        </div>

        <div className="mt-8 h-px w-full bg-white/8" />

        <div className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-2 sm:py-10 lg:grid-cols-3">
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
                  <span className={`text-secondary transition-transform lg:hidden ${isOpen ? 'rotate-45' : ''}`}>＋</span>
                </button>
                <ul className={`mt-4 space-y-2.5 lg:block ${isOpen ? 'max-lg:block' : 'max-lg:hidden'}`}>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="text-[14px] text-secondary transition-colors hover:text-primary">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <p className="text-[15px] font-semibold tracking-[-0.01em] text-secondary">
          Vos cryptos en garantie. Votre prêt en toute clarté.
        </p>

        <div className="mt-8 border-t border-white/8 py-8">
          <p className="text-[13px] leading-5 text-muted">© 2026 Cryptoloan. Tous droits réservés.</p>
          <p className="mt-3 max-w-3xl text-[12px] leading-5 text-muted">
            Les simulations et prix d’actifs sont indicatifs. Un prêt comporte un risque de perte de la garantie si son seuil de liquidation est atteint. Toute demande est soumise à examen.
          </p>
        </div>
      </div>
    </footer>
  )
}
