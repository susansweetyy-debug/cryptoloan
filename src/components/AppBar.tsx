import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from './Brand'

export function AppBar() {
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <div className="relative z-40 bg-ink-950">
      <div className="container-page">
        <div className="flex h-[52px] items-center gap-3">
          <button
            onClick={() => setVisible(false)}
            className="text-secondary transition-colors hover:text-primary"
            aria-label="Fermer la bannière"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>

          <BrandMark className="h-7 w-7 shrink-0" />

          <div className="min-w-0">
            <p className="truncate text-[14px] leading-4 font-semibold text-primary">
              Prêt adossé à des cryptos
            </p>
            <p className="flex items-center gap-1 text-[12px] leading-4 text-secondary">
              <span className="text-muted">Demande de prêt soumise à examen</span>
            </p>
          </div>

          <Link
            to="/pret/demande"
            className="ml-auto flex h-8 shrink-0 items-center justify-center rounded-[24px] bg-brand px-4 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90"
          >
            Déposer une demande
          </Link>
        </div>
      </div>
    </div>
  )
}
