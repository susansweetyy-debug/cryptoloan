/**
 * Multilingue.
 *
 * L'anglais est la langue de base : son dictionnaire est toujours présent.
 * Les autres langues sont chargées à la demande (import dynamique), pour ne
 * pas alourdir le premier chargement. Le choix du visiteur est mémorisé
 * localement et s'applique immédiatement à toute l'application.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getLocale, setCurrentLocale } from './current'
import { en } from './en'
import { DEFAULT_LOCALE, LOCALES, type Locale, type TranslationParams } from './types'

/** Dictionnaires déjà chargés. L'anglais est toujours présent. */
const DICTIONARIES: Partial<Record<Locale, Record<string, string>>> = { en }

/**
 * Chargement à la demande des dictionnaires non anglais.
 * L'anglais est importé statiquement : il est la langue de base et sert
 * aussi de repli quand une clé manque dans la langue choisie.
 */
const LOADERS: Record<Exclude<Locale, typeof DEFAULT_LOCALE>, () => Promise<Record<string, string>>> = {
  fr: async () => (await import('./fr')).fr,
  es: async () => (await import('./es')).es,
  de: async () => (await import('./de')).de,
}

/** Charge un dictionnaire s'il ne l'est pas déjà. */
async function ensureDictionary(locale: Locale): Promise<void> {
  if (DICTIONARIES[locale]) return
  if (locale === DEFAULT_LOCALE) {
    DICTIONARIES[locale] = en
    return
  }
  try {
    DICTIONARIES[locale] = await LOADERS[locale]()
  } catch {
    // Dictionnaire indisponible : l'anglais reste affiché.
  }
}

const STORAGE_KEY = 'cl_locale'

type I18nState = {
  locale: Locale
  setLocale: (locale: Locale) => void
  /** Texte traduit. Les `{paramètres}` sont remplacés par les valeurs fournies. */
  t: (key: string, params?: TranslationParams) => string
}

const I18nContext = createContext<I18nState>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (key) => key,
})

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved && LOCALES.includes(saved as Locale) ? (saved as Locale) : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readStoredLocale)
  /** Incrémenté quand un dictionnaire finit d'arriver, pour refaire le rendu. */
  const [revision, setRevision] = useState(0)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    setCurrentLocale(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Stockage indisponible : la langue reste valable pour la session.
    }
    void ensureDictionary(next).then(() => setRevision((value) => value + 1))
  }, [])

  useEffect(() => {
    setCurrentLocale(locale)
    document.documentElement.lang = locale
    void ensureDictionary(locale).then(() => setRevision((value) => value + 1))
  }, [locale])

  const t = useCallback(
    (key: string, params?: TranslationParams) => {
      const dict = DICTIONARIES[locale] ?? {}
      let value = dict[key]
      if (value === undefined) {
        // Repli sur l'anglais, puis sur la clé elle-même.
        value = DICTIONARIES[DEFAULT_LOCALE]?.[key] ?? key
      }
      if (params) {
        for (const [name, replacement] of Object.entries(params)) {
          value = value.split(`{${name}}`).join(String(replacement))
        }
      }
      return value
    },
    [locale, revision],
  )

  const value = useMemo<I18nState>(() => ({ locale, setLocale, t }), [locale, setLocale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/** Traduction courante. */
export function useT(): (key: string, params?: TranslationParams) => string {
  return useContext(I18nContext).t
}

/** Langue courante et changement de langue. */
export function useLocale(): { locale: Locale; setLocale: (locale: Locale) => void } {
  const { locale, setLocale } = useContext(I18nContext)
  return { locale, setLocale }
}

export { getLocale }
export type { Locale, TranslationParams }
