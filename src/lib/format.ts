/**
 * Formatage des montants.
 *
 * Cryptoloan est une plateforme crypto : l'unité de référence est le USDC,
 * un stablecoin, et non une devise fiduciaire. Tous les montants affichés —
 * prix de marché, montants empruntés, soldes de jeu — sont donc exprimés en
 * USDC, avec le nombre de décimales utile à un stablecoin.
 *
 * Le format suit la langue active (anglais par défaut) : un même montant ne
 * s'écrit pas de la même façon en anglais et en français.
 */
import { getLocaleTag } from '../i18n/current'

type Formatters = {
  usdc: Intl.NumberFormat
  usdcPrecise: Intl.NumberFormat
  number: Intl.NumberFormat
  token: Intl.NumberFormat
  compact: Intl.NumberFormat
}

let cache: { tag: string; formatters: Formatters } | null = null

function getFormatters(): Formatters {
  const tag = getLocaleTag()
  if (cache && cache.tag === tag) return cache.formatters

  const formatters: Formatters = {
    usdc: new Intl.NumberFormat(tag, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    usdcPrecise: new Intl.NumberFormat(tag, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }),
    number: new Intl.NumberFormat(tag, {
      maximumFractionDigits: 2,
    }),
    token: new Intl.NumberFormat(tag, {
      maximumFractionDigits: 8,
    }),
    compact: new Intl.NumberFormat(tag, {
      notation: 'compact',
      maximumFractionDigits: 1,
    }),
  }

  cache = { tag, formatters }
  return formatters
}

/** Montant en USDC, deux décimales. */
export const formatUsdc = (value: number) => `${getFormatters().usdc.format(value)} USDC`

/** Montant en USDC, jusqu'à six décimales. */
export const formatUsdcPrecise = (value: number) =>
  `${getFormatters().usdcPrecise.format(value)} USDC`

export const formatNumber = (value: number) => getFormatters().number.format(value)
export const formatCompact = (value: number) => getFormatters().compact.format(value)

/** Quantité d'un actif crypto, avec la précision de l'actif. */
export const formatToken = (value: number) =>
  getFormatters().token.format(Number(value.toFixed(8)))

/** Pourcentage, avec le séparateur décimal de la langue active. */
export const formatPercent = (value: number, decimals = 2) =>
  `${getFormatters().number.format(Number(value.toFixed(decimals)))} %`

export const formatSignedPercent = (value: number, decimals = 2) =>
  `${value > 0 ? '+' : ''}${getFormatters().number.format(Number(value.toFixed(decimals)))} %`

/** Quantité de crypto, avec le nombre de décimales pertinent (8 max). */
export const formatUnits = (value: number) => {
  if (value === 0) return '0'
  if (value < 0.000001) return value.toExponential(2)
  return getFormatters().number.format(Number(value.toFixed(8)))
}
