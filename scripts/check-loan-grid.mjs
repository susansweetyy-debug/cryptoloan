/**
 * Contrôle de cohérence de la grille de prêt.
 *
 * La grille existe en deux endroits : `src/data/loan.ts` (affichage et
 * simulateur côté front) et `server/src/loan/grid.ts` (calculs côté
 * serveur, qui fait foi). Les deux fichiers doivent porter exactement les
 * mêmes valeurs : ce script échoue sinon.
 *
 *   node scripts/check-loan-grid.mjs
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const SHARED_KEYS = [
  'baseLtv',
  'liquidationLtv',
  'volatility',
  'aprMin',
  'aprMax',
  'priceUsdc',
]

function read(relative) {
  return readFileSync(path.join(ROOT, relative), 'utf8')
}

function toNumber(raw) {
  return Number(String(raw).replace(/_/g, '').replace(/'/g, ''))
}

/** Extrait `symbol -> { clé: valeur }` d'un tableau d'objets littéral. */
function extractAssets(source) {
  const assets = {}
  const blockPattern = /symbol:\s*'([A-Z]+)'([\s\S]*?)\n\s{2}\},/g
  let match
  while ((match = blockPattern.exec(source)) !== null) {
    const [, symbol, body] = match
    const values = {}
    for (const key of SHARED_KEYS) {
      const found = new RegExp(`${key}:\\s*([0-9_.]+)`).exec(body)
      if (found) values[key] = toNumber(found[1])
    }
    assets[symbol] = values
  }
  return assets
}

/** Extrait les limites de prêt des deux fichiers. */
function extractLimits(source) {
  const limits = {}
  for (const key of ['minAmountUsdc', 'maxAmountUsdc', 'minMonths', 'maxMonths']) {
    const found = new RegExp(`${key}:\\s*([0-9_]+)`).exec(source)
    if (found) limits[key] = toNumber(found[1])
  }
  const presets = /durationPresets:\s*\[([^\]]*)\]/.exec(source)
  if (presets) {
    limits.durationPresets = presets[1]
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((value) => Number.isFinite(value))
  }
  return limits
}

const frontSource = read('src/data/loan.ts')
const serverSource = read('server/src/loan/grid.ts')

const frontAssets = extractAssets(frontSource)
const serverAssets = extractAssets(serverSource)
const frontLimits = extractLimits(frontSource)
const serverLimits = extractLimits(serverSource)

const problems = []

const symbols = new Set([...Object.keys(frontAssets), ...Object.keys(serverAssets)])
for (const symbol of symbols) {
  const front = frontAssets[symbol]
  const server = serverAssets[symbol]
  if (!front) {
    problems.push(`${symbol} : absent de src/data/loan.ts`)
    continue
  }
  if (!server) {
    problems.push(`${symbol} : absent de server/src/loan/grid.ts`)
    continue
  }
  for (const key of SHARED_KEYS) {
    if (front[key] === undefined || server[key] === undefined) {
      problems.push(`${symbol}.${key} : valeur introuvable`)
      continue
    }
    if (front[key] !== server[key]) {
      problems.push(
        `${symbol}.${key} : front ${front[key]} ≠ serveur ${server[key]}`,
      )
    }
  }
}

for (const key of Object.keys(frontLimits)) {
  const front = frontLimits[key]
  const server = serverLimits[key]
  const same = Array.isArray(front)
    ? JSON.stringify(front) === JSON.stringify(server)
    : front === server
  if (!same) {
    problems.push(`limites.${key} : front ${JSON.stringify(front)} ≠ serveur ${JSON.stringify(server)}`)
  }
}

if (problems.length > 0) {
  console.error('La grille de prêt a divergé :')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(
  `Grille de prêt cohérente : ${symbols.size} collatéraux, ${SHARED_KEYS.length} valeurs par actif, limites identiques.`,
)
