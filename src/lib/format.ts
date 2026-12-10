/**
 * Formatage des montants.
 *
 * Cryptoloan est une plateforme crypto : l'unité de référence est le USDC,
 * un stablecoin, et non une devise fiduciaire. Tous les montants affichés —
 * prix de marché, montants empruntés, soldes de jeu — sont donc exprimés en
 * USDC, avec le nombre de décimales utile à un stablecoin.
 */

const usdcFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const usdcPreciseFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
})

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
})

/** Quantité d'un actif, jusqu'à 8 décimales (précision BTC/ETH). */
const tokenFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 8,
})

const compactFormatter = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** Montant en USDC, deux décimales. */
export const formatUsdc = (value: number) => `${usdcFormatter.format(value)} USDC`

/** Montant en USDC, jusqu'à six décimales. */
export const formatUsdcPrecise = (value: number) => `${usdcPreciseFormatter.format(value)} USDC`

export const formatNumber = (value: number) => numberFormatter.format(value)
export const formatCompact = (value: number) => compactFormatter.format(value)

/** Quantité d'un actif crypto, avec la précision de l'actif. */
export const formatToken = (value: number) => tokenFormatter.format(Number(value.toFixed(8)))

export const formatPercent = (value: number, decimals = 2) =>
  `${value.toFixed(decimals).replace('.', ',')} %`

export const formatSignedPercent = (value: number, decimals = 2) =>
  `${value > 0 ? '+' : ''}${value.toFixed(decimals).replace('.', ',')} %`

/** Quantité de crypto, avec le nombre de décimales pertinent (8 max). */
export const formatUnits = (value: number) => {
  if (value === 0) return '0'
  if (value < 0.000001) return value.toExponential(2)
  return numberFormatter.format(Number(value.toFixed(8)))
}
