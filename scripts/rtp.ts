/**
 * Mesure du RTP et de la volatilité du jeu « Cryptoloan Heat ».
 *
 *   node scripts/rtp.ts [nombre de tours]
 *
 * Le script exécute exactement la mathématique livrée par le serveur
 * (server/src/game/math.ts) et la configuration de jeu livrée par le serveur
 * (server/src/game/config.ts) : le RTP publié est donc bien celui du jeu en
 * production.
 *
 * Trois mesures :
 *   1. le RTP de base de la table de gains (tours simples, mise de 1 USDC) ;
 *   2. le RTP effectif par palier de super combo, mesuré à solde de référence
 *      constant : la mise automatique est recalculée sur ce solde, les
 *      séquences sont obligatoires, les profits de palier et de fin de
 *      séquence s'ajoutent, et le plafond de gain s'applique ;
 *   3. une session réelle (solde variable) à titre de diagnostic : évolution
 *      du solde et RTP observé sur le chemin.
 */
import {
  createRng,
  spin,
  SYMBOL_DEFS,
  SYMBOL_IDS,
  REFERENCE_RTP,
} from '../server/src/game/math.ts'
import { getConfig, resolveAmount } from '../server/src/game/config.ts'

const SPINS = Number(process.argv[2] ?? 3_000_000)
const BET = 1
const REFERENCE_BALANCE = 500
const TRANSFER = 500

const rng = createRng(0x5eed_1234)

let totalStake = 0
let totalReturn = 0
let totalWin = 0
let hits = 0
let maxWin = 0
let maxMultiplier = 0
let scatterHits = 0

const perSymbolReturn: Record<string, number> = {}
const perSymbolHits: Record<string, number> = {}
for (const id of SYMBOL_IDS) {
  perSymbolReturn[id] = 0
  perSymbolHits[id] = 0
}

const started = Date.now()

for (let i = 0; i < SPINS; i += 1) {
  const result = spin(rng, BET)
  totalStake += BET
  totalReturn += result.payout
  if (result.totalMultiplier > 0) {
    hits += 1
    totalWin += result.totalMultiplier
    if (result.totalMultiplier > maxMultiplier) maxMultiplier = result.totalMultiplier
  }
  if (result.payout > maxWin) maxWin = result.payout
  if (result.scatterCount >= 3) scatterHits += 1

  for (const win of result.wins) {
    perSymbolReturn[win.symbol] += win.payout
    perSymbolHits[win.symbol] += 1
  }
}

// Variance pour la volatilité (écart-type du multiplicateur de gain).
let variance = 0
for (let i = 0; i < SPINS; i += 1) {
  const r = spin(rng, BET)
  const x = r.totalMultiplier
  variance += x * x
}
variance /= SPINS
const mean = totalWin / SPINS
const volatility = Math.sqrt(Math.max(0, variance - mean * mean))

const rtp = totalReturn / totalStake
const elapsed = ((Date.now() - started) / 1000).toFixed(1)

console.log('='.repeat(74))
console.log('CRYPTOLOAN HEAT — mesure du RTP')
console.log('='.repeat(74))
console.log(`Tours simulés      : ${SPINS.toLocaleString('fr-FR')}`)
console.log(`Durée              : ${elapsed} s`)
console.log('')
console.log(`RTP de base        : ${(rtp * 100).toFixed(3)} %`)
console.log(`RTP de référence   : ${(REFERENCE_RTP * 100).toFixed(3)} % (constante du moteur)`)
console.log(`Taux de gain       : ${((hits / SPINS) * 100).toFixed(2)} %`)
console.log(`Gain moyen         : ${mean.toFixed(3)} × la mise`)
console.log(`Gain max           : ${maxMultiplier} × la mise`)
console.log(`Écart-type         : ${volatility.toFixed(3)}`)
console.log(`Scatter ≥ 3        : ${((scatterHits / SPINS) * 100).toFixed(4)} % des tours`)

/* ── RTP effectif, à solde de référence constant ──────────────────── */

const config = getConfig()

type SimResult = {
  rtp: number
  combos: number
  stake: number
  returned: number
  comboProfit: number
  sequenceProfit: number
}

/**
 * Mesure à solde constant : le joueur joue avec un solde de référence, la
 * mise automatique et les paliers sont recalculés dessus. C'est la mesure
 * reproductible, celle qui est publiée.
 */
function simulateReference(tierId: string | null, spins: number): SimResult {
  const r = createRng(0xc0ffee ^ (tierId ? tierId.length * 7919 : 13) ^ spins)
  const tier = tierId ? config.combo.tiers.find((t) => t.id === tierId) : undefined
  const heatRequired = config.combo.heatRequired

  let heat = 0
  let spinsDone = 0
  let sequenceStake = 0
  let totalStake = 0
  let totalReturn = 0
  let comboProfit = 0
  let sequenceProfit = 0
  let combos = 0

  for (let i = 0; i < spins; i += 1) {
    const balance = REFERENCE_BALANCE

    let stake = resolveAmount(config.stake, balance)
    let profit = 0
    let scale = 1
    if (tier && heat >= heatRequired && balance >= config.combo.minBalance) {
      const engaged = resolveAmount(tier.stake, balance) + tier.extraStake
      stake = engaged
      profit = resolveAmount(tier.profit, engaged)
      scale = tier.rtp / REFERENCE_RTP
      heat = 0
      combos += 1
    }

    totalStake += stake
    sequenceStake += stake

    const result = spin(r, stake, scale)
    let payout = result.payout
    const cap = resolveAmount(config.limits.maxWin, balance)
    if (cap > 0 && payout > cap) payout = cap

    totalReturn += payout + profit
    comboProfit += profit
    heat = Math.min(heatRequired, heat + result.heatGain)
    spinsDone += 1

    if (spinsDone >= config.sequence.spins) {
      const bonus = resolveAmount(config.sequence.bonus, sequenceStake)
      totalReturn += bonus
      sequenceProfit += bonus
      spinsDone = 0
      sequenceStake = 0
    }
  }

  return {
    rtp: totalStake > 0 ? totalReturn / totalStake : 0,
    combos,
    stake: totalStake,
    returned: totalReturn,
    comboProfit,
    sequenceProfit,
  }
}

/* ── Session réelle : solde variable, à titre de diagnostic ───────── */

function simulateSession(tierId: string | null, spins: number) {
  const r = createRng(0x5a1ad ^ (tierId ? tierId.length * 104729 : 7) ^ spins)
  const tier = tierId ? config.combo.tiers.find((t) => t.id === tierId) : undefined
  const heatRequired = config.combo.heatRequired

  let balance = REFERENCE_BALANCE
  let heat = 0
  let spinsDone = 0
  let sequenceStake = 0
  let totalStake = 0
  let totalReturn = 0
  let minBalance = balance
  let maxBalance = balance
  let transfers = 0

  for (let i = 0; i < spins; i += 1) {
    if (balance < config.limits.minBalanceToPlay) {
      balance += TRANSFER
      transfers += TRANSFER
    }
    const balanceBefore = balance

    let stake = resolveAmount(config.stake, balanceBefore)
    let profit = 0
    let scale = 1
    if (tier && heat >= heatRequired && balanceBefore >= config.combo.minBalance) {
      const engaged = resolveAmount(tier.stake, balanceBefore) + tier.extraStake
      stake = engaged
      profit = resolveAmount(tier.profit, engaged)
      scale = tier.rtp / REFERENCE_RTP
      heat = 0
    }

    balance = balanceBefore - stake
    totalStake += stake
    sequenceStake += stake

    const result = spin(r, stake, scale)
    let payout = result.payout
    const cap = resolveAmount(config.limits.maxWin, balanceBefore)
    if (cap > 0 && payout > cap) payout = cap

    balance += payout + profit
    totalReturn += payout + profit
    heat = Math.min(heatRequired, heat + result.heatGain)
    spinsDone += 1

    if (spinsDone >= config.sequence.spins) {
      const bonus = resolveAmount(config.sequence.bonus, sequenceStake)
      balance += bonus
      totalReturn += bonus
      spinsDone = 0
      sequenceStake = 0
    }

    if (balance < minBalance) minBalance = balance
    if (balance > maxBalance) maxBalance = balance
  }

  return {
    rtp: totalStake > 0 ? totalReturn / totalStake : 0,
    minBalance,
    maxBalance,
    endBalance: balance,
    transfers,
  }
}

const simSpins = Math.min(SPINS, 1_000_000)

console.log('')
console.log(
  `RTP effectif — solde de référence ${REFERENCE_BALANCE} USDC, mise automatique ${Math.round(
    config.stake.percent * 100,
  )} % du solde, séquences de ${config.sequence.spins} tours :`,
)
for (const tier of [null, ...config.combo.tiers.map((t) => t.id)]) {
  const s = simulateReference(tier, simSpins)
  const label = tier
    ? config.combo.tiers.find((t) => t.id === tier)?.label ?? tier
    : 'sans combo'
  console.log(
    `  ${label.padEnd(11)} RTP ${(s.rtp * 100).toFixed(2).padStart(6)} %   combos : ${s.combos
      .toLocaleString('fr-FR')
      .padStart(7)}   engagé : ${s.stake.toLocaleString('fr-FR').padStart(12)} USDC   profits paliers : ${s.comboProfit
      .toLocaleString('fr-FR')
      .padStart(10)} USDC   fin de séquence : ${s.sequenceProfit.toLocaleString('fr-FR').padStart(9)} USDC`,
  )
}

console.log('')
console.log('Session réelle (solde variable, diagnostic) :')
for (const tier of [null, ...config.combo.tiers.map((t) => t.id)]) {
  const s = simulateSession(tier, simSpins)
  const label = tier
    ? config.combo.tiers.find((t) => t.id === tier)?.label ?? tier
    : 'sans combo'
  console.log(
    `  ${label.padEnd(11)} RTP observé ${(s.rtp * 100).toFixed(2).padStart(6)} %   solde ${s.minBalance
      .toFixed(0)
      .padStart(6)} → ${s.maxBalance.toFixed(0).padStart(8)} USDC   fin ${s.endBalance
      .toFixed(0)
      .padStart(8)} USDC   transferts ${s.transfers.toLocaleString('fr-FR').padStart(9)} USDC`,
  )
}

console.log('')
console.log('Contribution par symbole :')
for (const id of SYMBOL_IDS) {
  const def = SYMBOL_DEFS[id]
  if (!def.pays) continue
  const share = (perSymbolReturn[id] / totalReturn) * 100
  console.log(
    `  ${id.padEnd(6)} p=${def.p.toFixed(2)}  part du RTP : ${share.toFixed(2).padStart(6)} %   combos : ${perSymbolHits[id].toLocaleString('fr-FR')}`,
  )
}
console.log('='.repeat(74))
