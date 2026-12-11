/** Langues disponibles. L'anglais est la langue de base. */
export type Locale = 'en' | 'fr' | 'es' | 'de'

export const LOCALES: Locale[] = ['en', 'fr', 'es', 'de']

/** Constante littérale : permet `Exclude<Locale, typeof DEFAULT_LOCALE>`. */
export const DEFAULT_LOCALE = 'en' as const

/** Libellé de chaque langue, dans la langue elle-même. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
}

/** Variante de locale utilisée pour les dates et les nombres. */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
}

export type TranslationParams = Record<string, string | number>
