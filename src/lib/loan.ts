import {
  FEE_POLICY,
  LOAN_LIMITS,
  MIN_DYNAMIC_LTV,
  VOLATILITY_LTV_FACTOR,
  VOLATILITY_LTV_THRESHOLD,
  getCollateral,
  type CollateralAsset,
} from '../data/loan'

export type Quote = {
  asset: CollateralAsset
  /** Montant emprunté, en USDC. */
  amount: number
  months: number
  /** APR effectif, en %. */
  apr: number
  /** LTV maximal autorisé après ajustement par volatilité, en %. */
  ltvMax: number
  /** LTV à l'ouverture du prêt, en %. */
  ltvUsed: number
  /** Seuil de liquidation, en % de LTV. */
  liquidationLtv: number
  /** Mensualité hors frais, en USDC. */
  monthly: number
  /** Intérêts totaux sur la durée, en USDC. */
  totalInterest: number
  /** Capital + intérêts, en USDC. */
  totalDue: number
  /** Valeur du collatéral nécessaire à l'ouverture, en USDC. */
  collateralValue: number
  /** Quantité de collatéral à déposer, dans l'unité de l'actif. */
  collateralUnits: number
  /** Prix de l'actif qui déclencherait la liquidation, en USDC. */
  liquidationPrice: number
  /** Baisse de prix nécessaire depuis aujourd'hui, en % (nombre positif). */
  liquidationDrop: number
  fees: {
    origination: number
    network: number
    total: number
  }
}

/**
 * LTV maximal après ajustement par volatilité.
 *
 * Un collatéral très volatil se voit plafonné plus bas : c'est le mécanisme
 * qui évite qu'un prêt sous-garanti survive à un marché normal.
 */
export function dynamicLtv(asset: CollateralAsset): number {
  const penalty = Math.max(0, asset.volatility - VOLATILITY_LTV_THRESHOLD) * VOLATILITY_LTV_FACTOR
  return Math.max(MIN_DYNAMIC_LTV, Number((asset.baseLtv - penalty).toFixed(2)))
}

/**
 * APR interpolé sur la durée : minimal à 6 mois, maximal à 36 mois.
 * Les durées courtes coûtent moins cher au total, mais l'APR monte.
 */
export function aprFor(asset: CollateralAsset, months: number): number {
  const { minMonths, maxMonths } = LOAN_LIMITS
  const t = (months - minMonths) / (maxMonths - minMonths)
  const clamped = Math.min(1, Math.max(0, t))
  return Number((asset.aprMin + (asset.aprMax - asset.aprMin) * clamped).toFixed(2))
}

/**
 * Calcul d'une simulation de prêt.
 *
 * Intérêts simples (pas compounds) : le coût total du crédit est connu dès
 * la signature et ne bouge plus. Mensualité = (capital + intérêts) / durée.
 */
export function computeQuote(params: {
  amount: number
  months: number
  collateralSymbol: string
  /** Prix de l'actif utilisé pour la simulation (surchargable pour les tests). */
  priceOverride?: number
}): Quote {
  const { amount, months, collateralSymbol } = params
  const asset = getCollateral(collateralSymbol)

  const clampedAmount = Math.min(
    LOAN_LIMITS.maxAmountUsdc,
    Math.max(LOAN_LIMITS.minAmountUsdc, amount),
  )
  const clampedMonths = Math.min(
    LOAN_LIMITS.maxMonths,
    Math.max(LOAN_LIMITS.minMonths, months),
  )

  const price = params.priceOverride ?? asset.priceUsdc
  const apr = aprFor(asset, clampedMonths)
  const ltvMax = dynamicLtv(asset)

  // Collatéral nécessaire : le montant emprunté rapporté au LTV maximal.
  const collateralValue = (clampedAmount / ltvMax) * 100
  const collateralUnits = collateralValue / price

  // Intérêts simples sur le capital.
  const years = clampedMonths / 12
  const totalInterest = (clampedAmount * apr * years) / 100
  const totalDue = clampedAmount + totalInterest
  const monthly = totalDue / clampedMonths

  const ltvUsed = (clampedAmount / collateralValue) * 100

  // Le collatéral est liquidé quand le LTV atteint le seuil : prix × LTV/seuil.
  const liquidationPrice = price * (ltvMax / asset.liquidationLtv)
  const liquidationDrop = (1 - liquidationPrice / price) * 100

  const origination = (clampedAmount * FEE_POLICY.originationRate) / 100
  const network = asset.networkFeeUsdc

  return {
    asset,
    amount: clampedAmount,
    months: clampedMonths,
    apr,
    ltvMax,
    ltvUsed,
    liquidationLtv: asset.liquidationLtv,
    monthly,
    totalInterest,
    totalDue,
    collateralValue,
    collateralUnits,
    liquidationPrice,
    liquidationDrop,
    fees: {
      origination,
      network,
      total: origination + network,
    },
  }
}

/**
 * LTV recalculé après une variation de prix du collatéral.
 * Le collatéral est réputé valorisé au nouveau prix, le prêt reste figé.
 */
export function ltvAfterPriceMove(quote: Quote, priceChangePercent: number): number {
  const newCollateralValue =
    quote.collateralUnits * quote.asset.priceUsdc * (1 + priceChangePercent / 100)
  if (newCollateralValue <= 0) return Number.POSITIVE_INFINITY
  return (quote.amount / newCollateralValue) * 100
}

/** Le prêt est liquidé à ce niveau de baisse de prix du collatéral. */
export function isLiquidated(quote: Quote, priceChangePercent: number): boolean {
  return ltvAfterPriceMove(quote, priceChangePercent) >= quote.liquidationLtv
}

/** Échéancier complet, pour le détail de la mensualité. */
export type ScheduleRow = {
  month: number
  interest: number
  principal: number
  balance: number
}

export function buildSchedule(quote: Quote): ScheduleRow[] {
  const rows: ScheduleRow[] = []
  const monthlyInterest = (quote.amount * quote.apr) / 100 / 12
  let balance = quote.amount

  for (let month = 1; month <= quote.months; month += 1) {
    const interest = monthlyInterest
    const principal = quote.monthly - interest
    balance = Math.max(0, balance - principal)
    rows.push({ month, interest, principal, balance })
  }

  return rows
}
