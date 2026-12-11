/**
 * Langue active.
 *
 * Conservée dans un module pour que les fonctions de formatage
 * (`src/lib/format.ts`) puissent s'en servir sans propager la langue dans
 * toutes leurs signatures.
 */
import { DEFAULT_LOCALE, LOCALE_TAGS, type Locale } from './types'

let current: Locale = DEFAULT_LOCALE

export function getLocale(): Locale {
  return current
}

export function setCurrentLocale(locale: Locale): void {
  current = locale
}

/** Étiquette de locale pour `Intl` (dates, nombres). */
export function getLocaleTag(): string {
  return LOCALE_TAGS[current]
}
