export type Coin = {
  name: string
  symbol: string
  price: string
  change: number
  /** Normalised price points (0..1) used to draw the sparkline. */
  series: number[]
}

/** Deterministic pseudo-random walk so the sparklines stay stable between renders. */
function series(seed: number, drift: number, length = 28): number[] {
  let s = seed
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }

  const out: number[] = []
  let value = 0.5
  for (let i = 0; i < length; i += 1) {
    value += (rand() - 0.5) * 0.09 + drift
    out.push(Math.min(1, Math.max(0, value)))
  }
  return out
}

export const coins: Coin[] = [
  { name: 'Bitcoin', symbol: 'BTC', price: '43 994,72 USDC', change: -5.37, series: series(11, -0.004) },
  { name: 'Ethereum', symbol: 'ETH', price: '1 354,77 USDC', change: -3.5, series: series(23, -0.003) },
  { name: 'Cronos', symbol: 'CRO', price: '0,03282816 USDC', change: 0.09, series: series(37, 0.001) },
  { name: 'Solana', symbol: 'SOL', price: '54,86 USDC', change: -5.01, series: series(41, -0.005) },
  { name: 'XRP', symbol: 'XRP', price: '0,74070748 USDC', change: -2.35, series: series(53, -0.002) },
  { name: 'Dogecoin', symbol: 'DOGE', price: '0,04428250 USDC', change: -4.22, series: series(67, -0.004) },
  { name: 'Litecoin', symbol: 'LTC', price: '33,02 USDC', change: -1.71, series: series(71, -0.002) },
  { name: 'Stellar', symbol: 'XLM', price: '0,10977079 USDC', change: -4.72, series: series(83, -0.005) },
  { name: 'Shiba Inu', symbol: 'SHIB', price: '0,00000303 USDC', change: -2.89, series: series(97, -0.003) },
  { name: 'Pepe', symbol: 'PEPE', price: '0,00000335 USDC', change: -1.99, series: series(103, -0.002) },
  { name: 'Pudgy Penguins', symbol: 'PENGU', price: '0,00307419 USDC', change: -1.09, series: series(109, -0.001) },
  { name: 'OFFICIAL TRUMP', symbol: 'TRUMP', price: '0,70316708 USDC', change: 1.79, series: series(127, 0.002) },
]

/** Coins used by the "Tendances" tab. */
export const trending = coins.slice(0, 8)
/** Coins used by the "Top movers" tab. */
export const topMovers = [coins[11], coins[2], coins[0], coins[3], coins[7], coins[5], coins[4], coins[1]]
