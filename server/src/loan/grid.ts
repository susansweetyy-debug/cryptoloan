/**
 * Grille produit du prêt — version serveur.
 *
 * Cette grille doit rester identique à `src/data/loan.ts` (côté front) :
 * le script `scripts/check-loan-grid.mjs` compare les deux fichiers et
 * échoue si les valeurs divergent. Toute modification doit être faite
 * dans les deux endroits, puis vérifiée par le script.
 *
 * Rappel du modèle économique :
 *   - l'APR est l'intérêt annuel payé sur le capital emprunté ;
 *   - le collatéral (garantie) est bloqué par le client, ce n'est pas un
 *     frais : il couvre le risque et reste au client ;
 *   - la garantie exigée vaut montant du prêt / LTV de l'actif.
 */

export type LoanAsset = {
  symbol: string
  name: string
  /** LTV maximal de base, avant ajustement par volatilité, en %. */
  baseLtv: number
  /** Seuil de liquidation, en % de LTV. */
  liquidationLtv: number
  /** Volatilité annualisée retenue pour l'ajustement dynamique du LTV. */
  volatility: number
  /** APR minimal (durée courte) et maximal (36 mois), en %. */
  aprMin: number
  aprMax: number
  /** Prix de valorisation du collatéral, en USDC. */
  priceUsdc: number
}

export const LOAN_ASSETS: LoanAsset[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    baseLtv: 70,
    liquidationLtv: 85,
    volatility: 0.55,
    aprMin: 7.5,
    aprMax: 11.5,
    priceUsdc: 43_994.72,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    baseLtv: 65,
    liquidationLtv: 80,
    volatility: 0.7,
    aprMin: 8,
    aprMax: 12.5,
    priceUsdc: 1_354.77,
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    baseLtv: 40,
    liquidationLtv: 70,
    volatility: 1.05,
    aprMin: 9.5,
    aprMax: 14.5,
    priceUsdc: 54.86,
  },
  {
    symbol: 'CRO',
    name: 'Cronos',
    baseLtv: 45,
    liquidationLtv: 70,
    volatility: 0.95,
    aprMin: 6.9,
    aprMax: 9.5,
    priceUsdc: 0.03282816,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    baseLtv: 80,
    liquidationLtv: 90,
    volatility: 0.02,
    aprMin: 6.9,
    aprMax: 9.9,
    priceUsdc: 1,
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    baseLtv: 78,
    liquidationLtv: 88,
    volatility: 0.03,
    aprMin: 6.9,
    aprMax: 10.4,
    priceUsdc: 1,
  },
]

export const LOAN_LIMITS = {
  minAmountUsdc: 1_000,
  maxAmountUsdc: 250_000,
  minMonths: 6,
  maxMonths: 36,
  durationPresets: [6, 12, 24, 36],
} as const

/** Au-delà de cette volatilité, le LTV maximal commence à se réduire. */
export const VOLATILITY_LTV_THRESHOLD = 0.75
export const VOLATILITY_LTV_FACTOR = 15
export const MIN_DYNAMIC_LTV = 30

export function getAsset(symbol: string): LoanAsset | undefined {
  const clean = String(symbol ?? '').trim().toUpperCase()
  return LOAN_ASSETS.find((a) => a.symbol === clean)
}

/**
 * LTV maximal après ajustement par volatilité : un collatéral très volatil
 * est plafonné plus bas. C'est le mécanisme qui évite qu'un prêt
 * sous-garanti survive à un marché normal.
 */
export function dynamicLtv(asset: LoanAsset): number {
  const penalty = Math.max(0, asset.volatility - VOLATILITY_LTV_THRESHOLD) * VOLATILITY_LTV_FACTOR
  return Math.max(MIN_DYNAMIC_LTV, Number((asset.baseLtv - penalty).toFixed(2)))
}

/** APR interpolé sur la durée : minimal à 6 mois, maximal à 36 mois. */
export function aprFor(asset: LoanAsset, months: number): number {
  const { minMonths, maxMonths } = LOAN_LIMITS
  const t = (months - minMonths) / (maxMonths - minMonths)
  const clamped = Math.min(1, Math.max(0, t))
  return Number((asset.aprMin + (asset.aprMax - asset.aprMin) * clamped).toFixed(2))
}

export type LoanQuote = {
  symbol: string
  asset: LoanAsset
  amount: number
  months: number
  /** APR effectif, en %. */
  apr: number
  /** LTV maximal après ajustement de volatilité, en %. */
  ltvMax: number
  /** Seuil de liquidation, en % de LTV. */
  liquidationLtv: number
  /** Mensualité hors frais, en USDC. */
  monthly: number
  /** Intérêts totaux sur la durée, en USDC. */
  totalInterest: number
  /** Capital + intérêts, en USDC. */
  totalDue: number
  /** Valeur de collatéral à déposer, en USDC. */
  collateralValue: number
  /** Quantité de collatéral à déposer, dans l'unité de l'actif. */
  collateralUnits: number
  /** Prix de l'actif qui déclencherait la liquidation, en USDC. */
  liquidationPrice: number
  /** Baisse de prix nécessaire depuis aujourd'hui, en % (nombre positif). */
  liquidationDrop: number
}

/**
 * Simulation d'un prêt. Mêmes formules que le simulateur du front
 * (`src/lib/loan.ts`) : intérêts simples, mensualité constante, collatéral
 * valorisé au prix de l'actif.
 */
export function quoteLoan(input: {
  amount: number
  months: number
  symbol: string
}): LoanQuote {
  const asset = getAsset(input.symbol)
  if (!asset) {
    throw new LoanError('ASSET_UNKNOWN', `Collatéral inconnu : ${input.symbol}`, 400)
  }

  const amount = Number(input.amount)
  const months = Number(input.months)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new LoanError('AMOUNT_INVALID', 'Montant de prêt invalide.', 400)
  }
  if (!Number.isFinite(months) || months <= 0) {
    throw new LoanError('DURATION_INVALID', 'Durée de prêt invalide.', 400)
  }

  const clampedAmount = Math.min(
    LOAN_LIMITS.maxAmountUsdc,
    Math.max(LOAN_LIMITS.minAmountUsdc, amount),
  )
  const clampedMonths = Math.min(
    LOAN_LIMITS.maxMonths,
    Math.max(LOAN_LIMITS.minMonths, Math.round(months)),
  )

  const apr = aprFor(asset, clampedMonths)
  const ltvMax = dynamicLtv(asset)
  const collateralValue = (clampedAmount / ltvMax) * 100
  const collateralUnits = collateralValue / asset.priceUsdc

  const years = clampedMonths / 12
  const totalInterest = (clampedAmount * apr * years) / 100
  const totalDue = clampedAmount + totalInterest
  const monthly = totalDue / clampedMonths

  const liquidationPrice = asset.priceUsdc * (ltvMax / asset.liquidationLtv)
  const liquidationDrop = (1 - liquidationPrice / asset.priceUsdc) * 100

  return {
    symbol: asset.symbol,
    asset,
    amount: clampedAmount,
    months: clampedMonths,
    apr,
    ltvMax,
    liquidationLtv: asset.liquidationLtv,
    monthly: round2(monthly),
    totalInterest: round2(totalInterest),
    totalDue: round2(totalDue),
    collateralValue: round2(collateralValue),
    collateralUnits,
    liquidationPrice: round2(liquidationPrice),
    liquidationDrop: round2(liquidationDrop),
  }
}

/** Erreur métier du module de prêt. */
export class LoanError extends Error {
  status: number
  code: string

  constructor(code: string, message: string, status = 400) {
    super(message)
    this.code = code
    this.status = status
  }
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100
}
