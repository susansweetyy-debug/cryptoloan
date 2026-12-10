/**
 * Paramètres produits du prêt Cryptoloan.
 *
 * Les fourchettes, LTV, seuils de liquidation et APR sont regroupés ici pour
 * que le simulateur, la grille de taux et l'API partagent la même source de
 * vérité. Un ajustement commercial se fait à un seul endroit.
 */

export type CollateralAsset = {
  symbol: string
  name: string
  /** Couleur de pastille (reprise de la palette marché). */
  color: string
  /** Prix indicatif en USDC. */
  priceUsdc: number
  /** LTV maximal de base, avant ajustement par volatilité. */
  baseLtv: number
  /** Seuil de liquidation, en % de LTV. */
  liquidationLtv: number
  /** Volatilité annualisée retenue pour l'ajustement dynamique du LTV. */
  volatility: number
  /** APR min (3 mois) et max (36 mois), en %. */
  aprMin: number
  aprMax: number
  /** Frais de réseau estimés pour le retrait du collatéral, en USDC. */
  networkFeeUsdc: number
}

export const COLLATERALS: CollateralAsset[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    color: '#F7931A',
    priceUsdc: 43_994.72,
    baseLtv: 70,
    liquidationLtv: 85,
    volatility: 0.55,
    aprMin: 7.5,
    aprMax: 11.5,
    networkFeeUsdc: 12,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    color: '#627EEA',
    priceUsdc: 1_354.77,
    baseLtv: 65,
    liquidationLtv: 80,
    volatility: 0.7,
    aprMin: 8,
    aprMax: 12.5,
    networkFeeUsdc: 9,
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    color: '#14F195',
    priceUsdc: 54.86,
    baseLtv: 40,
    liquidationLtv: 70,
    volatility: 1.05,
    aprMin: 9.5,
    aprMax: 14.5,
    networkFeeUsdc: 2,
  },
  {
    symbol: 'CRO',
    name: 'Cronos',
    color: '#0052FF',
    priceUsdc: 0.03282816,
    baseLtv: 45,
    liquidationLtv: 70,
    volatility: 0.95,
    aprMin: 6.9,
    aprMax: 9.5,
    networkFeeUsdc: 1,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    color: '#2775CA',
    priceUsdc: 1,
    baseLtv: 80,
    liquidationLtv: 90,
    volatility: 0.02,
    aprMin: 6.9,
    aprMax: 9.9,
    networkFeeUsdc: 3,
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    color: '#26A17B',
    priceUsdc: 1,
    baseLtv: 78,
    liquidationLtv: 88,
    volatility: 0.03,
    aprMin: 6.9,
    aprMax: 10.4,
    networkFeeUsdc: 3,
  },
]

export const LOAN_LIMITS = {
  minAmountUsdc: 1_000,
  maxAmountUsdc: 250_000,
  minMonths: 6,
  maxMonths: 36,
  durationPresets: [6, 12, 24, 36],
} as const

/**
 * Au-delà de ce seuil de volatilité annualisée, le LTV maximal commence à
 * se réduire. C'est la traduction chiffrée du risque : un collatéral qui
 * double de volatilité vaut moins de crédit.
 */
export const VOLATILITY_LTV_THRESHOLD = 0.75
export const VOLATILITY_LTV_FACTOR = 15
export const MIN_DYNAMIC_LTV = 30

export const FEE_POLICY = {
  /** Frais de dossier : 0 % — la philosophie du produit est « zéro frais caché ». */
  originationRate: 0,
  /** Frais de réseau au retrait du collatéral, variables selon l'actif. */
  latePenaltyRate: 0,
  prepaymentPenaltyRate: 0,
} as const

export function getCollateral(symbol: string): CollateralAsset {
  const found = COLLATERALS.find((c) => c.symbol === symbol)
  if (!found) throw new Error(`Collatéral inconnu : ${symbol}`)
  return found
}
