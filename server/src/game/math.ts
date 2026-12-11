/**
 * Mathématique de « Crypto Jackpot » — source de vérité unique.
 *
 * Ce module ne dépend d'aucun autre fichier. Il est importé :
 *   - par le moteur du jeu côté serveur (server/src/game/engine.ts) ;
 *   - par le script de mesure du RTP (scripts/rtp.ts), qui l'exécute tel quel.
 *
 * Le RTP publié est donc mesuré sur le code qui sert réellement les tours.
 * Aucune configuration de mise, de palier ou de séquence ne vit ici : ces
 * règles sont pilotées par le serveur (server/src/game/config.ts).
 */

export type SymbolId = 'XRP' | 'USDC' | 'DOGE' | 'SOL' | 'ETH' | 'BTC' | 'CROWN'

export type SymbolDef = {
  id: SymbolId
  label: string
  color: string
  /** Probabilité d'apparition sur une case. */
  p: number
  /** Multiplicateurs de gain pour 3, 4 et 5 symboles alignés. */
  pays: readonly number[] | null
  /** Le scatter paie n'importe où et alimente la jauge de chaleur. */
  scatter?: boolean
}

export const SYMBOL_DEFS: Record<SymbolId, SymbolDef> = {
  XRP: { id: 'XRP', label: 'XRP', color: '#23292F', p: 0.4, pays: null },
  USDC: { id: 'USDC', label: 'USDC', color: '#2775CA', p: 0.18, pays: [0.5, 1.2, 4.5] },
  DOGE: { id: 'DOGE', label: 'DOGE', color: '#C2A633', p: 0.15, pays: [0.7, 1.6, 7.5] },
  SOL: { id: 'SOL', label: 'SOL', color: '#14F195', p: 0.11, pays: [1.0, 2.2, 10] },
  ETH: { id: 'ETH', label: 'ETH', color: '#627EEA', p: 0.08, pays: [1.2, 3.0, 15] },
  BTC: { id: 'BTC', label: 'BTC', color: '#F7931A', p: 0.05, pays: [1.5, 4.0, 20] },
  CROWN: { id: 'CROWN', label: 'Couronne', color: '#F5A623', p: 0.03, pays: [10, 25, 100, 300, 1000], scatter: true },
}

export const SYMBOL_IDS = Object.keys(SYMBOL_DEFS) as SymbolId[]

/**
 * RTP de référence de la table de gains, mesuré par `scripts/rtp.ts` sur
 * 3 millions de tours. Le moteur s'en sert pour convertir le RTP visé d'un
 * palier de super combo en échelle de paiement.
 */
export const REFERENCE_RTP = 0.9192

/** Cinq colonnes et quatre lignes. */
export type Grid = SymbolId[][]

export type WinLine = {
  symbol: SymbolId
  /** Nombre de symboles alignés (3, 4 ou 5). */
  count: number
  /** Nombre de combinaisons gagnantes. */
  ways: number
  /** Gain exprimé en multiple de la mise (échelle de paiement incluse). */
  payout: number
  /** Cases à mettre en évidence. */
  positions: { reel: number; row: number }[]
}

export type SpinResult = {
  grid: Grid
  wins: WinLine[]
  scatterCount: number
  /** Gain total exprimé en multiple de la mise (avant multiplicateur global). */
  totalMultiplier: number
  /** Gain total réellement payé (mise × multiplicateur global). */
  payout: number
  /** Gain de chaleur obtenu sur ce tour. */
  heatGain: number
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickSymbol(rng: () => number): SymbolId {
  const r = rng()
  let acc = 0
  for (const id of SYMBOL_IDS) {
    acc += SYMBOL_DEFS[id].p
    if (r < acc) return id
  }
  return 'XRP'
}

/** Tire une grille 5 × 4. Chaque case est tirée indépendamment. */
export function spinGrid(rng: () => number): Grid {
  const grid: Grid = []
  for (let reel = 0; reel < 5; reel += 1) {
    const column: SymbolId[] = []
    for (let row = 0; row < 4; row += 1) column.push(pickSymbol(rng))
    grid.push(column)
  }
  return grid
}

/**
 * Évalue une grille.
 *
 * Paiement « ways » : un symbole gagne s'il est présent sur les cylindres 1, 2
 * et 3 (au minimum). Chaque cylindre contribue le nombre de cases qui lui
 * correspondent, et le produit donne le nombre de combinaisons.
 *
 * `payoutScale` module la table des gains : il sert aux paliers de super
 * combo, dont le RTP est plus bas que celui du jeu de base. Le multiplicateur
 * d'un tour de combo est ainsi porté par la mise, jamais par le gain.
 */
export function evaluateGrid(
  grid: Grid,
  bet: number,
  payoutScale = 1,
): SpinResult {
  const wins: WinLine[] = []
  let totalMultiplier = 0

  for (const id of SYMBOL_IDS) {
    const def = SYMBOL_DEFS[id]
    if (def.scatter || !def.pays) continue

    const perReel = grid.map((column) => {
      const positions: number[] = []
      column.forEach((symbol, row) => {
        if (symbol === id) positions.push(row)
      })
      return positions
    })

    // Nombre de cylindres consécutifs alignés depuis le premier.
    let aligned = 0
    for (const positions of perReel) {
      if (positions.length === 0) break
      aligned += 1
    }

    if (aligned < 3) continue

    const counts = perReel.map((p) => p.length)

    const addWin = (count: number, payoutIndex: number) => {
      const ways = counts.slice(0, count).reduce((acc, c) => acc * c, 1)
      const payout = ways * (def.pays as readonly number[])[payoutIndex] * payoutScale
      if (payout <= 0) return
      totalMultiplier += payout

      const positions: { reel: number; row: number }[] = []
      for (let reel = 0; reel < count; reel += 1) {
        for (const row of perReel[reel]) positions.push({ reel, row })
      }
      wins.push({ symbol: id, count, ways, payout, positions })
    }

    addWin(3, 0)
    if (aligned >= 4) addWin(4, 1)
    if (aligned >= 5) addWin(5, 2)
  }

  // Scatter : la couronne paie n'importe où.
  const scatterPositions: { reel: number; row: number }[] = []
  grid.forEach((column, reel) => {
    column.forEach((symbol, row) => {
      if (symbol === 'CROWN') scatterPositions.push({ reel, row })
    })
  })
  const scatterCount = scatterPositions.length
  if (scatterCount >= 3) {
    const def = SYMBOL_DEFS.CROWN
    const index = Math.min(scatterCount - 3, (def.pays as readonly number[]).length - 1)
    const scatterPayout = (def.pays as readonly number[])[index] * payoutScale
    totalMultiplier += scatterPayout
    wins.push({
      symbol: 'CROWN',
      count: scatterCount,
      ways: 1,
      payout: scatterPayout,
      positions: scatterPositions,
    })
  }

  const heatGain = (totalMultiplier > 0 ? 1 : 0) + (scatterCount >= 3 ? 1 : 0)

  return {
    grid,
    wins,
    scatterCount,
    totalMultiplier,
    payout: totalMultiplier * bet,
    heatGain,
  }
}

/** Un tour complet : tirage puis évaluation. */
export function spin(rng: () => number, bet: number, payoutScale = 1): SpinResult {
  return evaluateGrid(spinGrid(rng), bet, payoutScale)
}
