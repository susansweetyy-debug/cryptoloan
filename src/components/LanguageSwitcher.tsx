import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n'
import { LOCALES, LOCALE_LABELS } from '../i18n/types'

/**
 * Bouton de traduction : un globe qui ouvre la liste des langues.
 * La langue choisie est mémorisée et appliquée immédiatement.
 */
export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Language"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:bg-white/10 hover:text-primary"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[17px] w-[17px]">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 9h17M3.5 15h17" />
          <path d="M12 3c2.4 2.6 3.6 5.6 3.6 9S14.4 18.4 12 21c-2.4-2.6-3.6-5.6-3.6-9S9.6 5.6 12 3Z" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-10 right-0 z-50 min-w-[148px] overflow-hidden rounded-[12px] border border-white/10 bg-ink-850 py-1 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
          {LOCALES.map((code) => (
            <button
              key={code}
              onClick={() => {
                setLocale(code)
                setOpen(false)
              }}
              className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] transition-colors hover:bg-white/8 ${
                code === locale ? 'font-semibold text-brand-light' : 'text-secondary'
              }`}
            >
              <span>{LOCALE_LABELS[code]}</span>
              {code === locale && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-3.5 w-3.5">
                  <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
