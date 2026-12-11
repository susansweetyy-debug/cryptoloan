/** Catalogue déterministe des grilles Crypto Jackpot préenregistrées. */
import { createRng, evaluateGrid, spinGrid, type Grid } from './math.js'
import { supabase } from '../supabase.js'

export type RegisteredCombination = {
  id: string
  categoryId: string
  grid: Grid
}

const CATEGORY_IDS = ['loss', 'crypto_win1', 'crypto_win2', 'crypto_win3', 'crypto_win4', 'crypto_win5', 'mini', 'minor', 'major', 'grand', 'jackpot', 'super_combo'] as const
const WIN_SYMBOLS = ['USDC', 'DOGE', 'SOL', 'ETH', 'BTC'] as const
const COMBINATIONS_PER_CATEGORY = 1_000
const TOTAL_COMBINATIONS = CATEGORY_IDS.length * COMBINATIONS_PER_CATEGORY

function gridKey(grid: Grid): string {
  return grid.map((column) => column.join(',')).join('|')
}

function makeCombination(
  id: string,
  categoryId: string,
  rng: () => number,
  used: Set<string>,
): RegisteredCombination {
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const grid = spinGrid(rng)
    if (categoryId !== 'loss') {
      const symbol = WIN_SYMBOLS[Math.floor(rng() * WIN_SYMBOLS.length)]
      const row = Math.floor(rng() * 4)
      for (let reel = 0; reel < 3; reel += 1) grid[reel][row] = symbol
    }
    if (categoryId === 'jackpot') {
      // La couronne est le symbole scatter de déclenchement du bonus.
      for (let i = 0; i < 5; i += 1) grid[i][Math.floor(rng() * 4)] = 'CROWN'
    }
    const key = `${categoryId}:${gridKey(grid)}`
    const hasWin = evaluateGrid(grid, 1).payout > 0
    if (used.has(key) || (categoryId === 'loss' ? hasWin : !hasWin)) continue
    used.add(key)
    return { id, categoryId, grid }
  }
  throw new Error(`Impossible de générer une grille unique pour ${categoryId}.`)
}

function buildCatalog(): RegisteredCombination[] {
  const rng = createRng(0x43525950)
  const used = new Set<string>()
  return CATEGORY_IDS.flatMap((categoryId, categoryIndex) => Array.from({ length: COMBINATIONS_PER_CATEGORY }, (_, variant) => {
    const index = categoryIndex * COMBINATIONS_PER_CATEGORY + variant + 1
    return makeCombination(`CJ-${String(index).padStart(5, '0')}`, categoryId, rng, used)
  }))
}

export const REGISTERED_COMBINATIONS = buildCatalog()

/** Crée les entrées permanentes du catalogue si la migration Supabase est posée. */
export async function persistRegisteredCatalog(): Promise<void> {
  const { count, error: countError } = await supabase
    .from('game_combinations')
    .select('id', { count: 'exact', head: true })
  if (countError) {
    console.warn('Catalogue Crypto Jackpot non persisté dans Supabase :', countError.message)
    return
  }
  if ((count ?? 0) >= TOTAL_COMBINATIONS) return
  for (let start = 0; start < REGISTERED_COMBINATIONS.length; start += 250) {
    const batch = REGISTERED_COMBINATIONS.slice(start, start + 250).map((combination) => ({
      id: combination.id,
      category_id: combination.categoryId,
      grid: combination.grid,
    }))
    const { error } = await supabase.from('game_combinations').upsert(batch)
    if (error) {
      console.warn('Catalogue Crypto Jackpot incomplet dans Supabase :', error.message)
      return
    }
  }
}

/** Pioche une grille préenregistrée dans la catégorie imposée par la séquence. */
export function pickCombination(categoryId: string, rng: () => number): RegisteredCombination {
  const matches = REGISTERED_COMBINATIONS.filter((item) => item.categoryId === categoryId)
  if (matches.length === 0) throw new Error(`Aucune grille préenregistrée pour ${categoryId}.`)
  return matches[Math.floor(rng() * matches.length)]
}
