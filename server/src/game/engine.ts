/**
 * Moteur de jeu — règle, état et arbitrages.
 *
 * Toutes les décisions qui touchent l'argent sont prises ici, côté serveur :
 * le front ne fait que demander un tour et afficher le résultat.
 *
 * Trois notions structurent le jeu :
 *   - la **mise** est automatique : elle vaut une part du solde, ou un montant
 *     fixé par l'administration. Le joueur ne la choisit pas ;
 *   - le **profit** d'un super combo et le **bonus** de fin de séquence sont
 *     des montants administrables (part du solde ou montant fixe) ;
 *   - le **palier** engage le solde du joueur : le solde passe dans le
 *     négatif du montant supplémentaire, et c'est ce montant que le joueur
 *     voit à l'écran.
 */

import { getConfig, findTier, resolveAmount, type Amount, type ComboTierId } from './config.js'
import { spin, SYMBOL_DEFS, SYMBOL_IDS, REFERENCE_RTP, type Grid, type SpinResult } from './math.js'
import { payoutView } from './payments.js'
import type { GameSession, PendingCombo } from './sessions.js'

export class GameError extends Error {
  status: number
  code: string

  constructor(code: string, message: string, status = 400) {
    super(message)
    this.code = code
    this.status = status
  }
}

function dayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10)
}

/** Arrondi comptable : les soldes restent lisibles et sans bruit de flottant. */
function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/** Mise automatique du prochain tour, telle que le joueur la verra. */
export function nextStake(session: GameSession): number {
  const config = getConfig()
  return round2(resolveAmount(config.stake, session.balance))
}

/** Vue publique de la session, envoyée au front. */
export function snapshot(session: GameSession) {
  const config = getConfig()
  return {
    sessionId: session.id,
    balance: round2(session.balance),
    wallet: session.wallet,
    heat: session.heat,
    /** Compte connecté rattaché à la session (aucun si le client n'est pas connecté). */
    account: session.account
      ? { id: session.account.id, email: session.account.email, phone: session.account.phone }
      : null,
    /** Mise automatique du prochain tour. */
    stake: nextStake(session),
    ageConfirmed: session.ageConfirmed,
    excludedUntil: session.excludedUntil,
    comboCredits: session.comboCredits,
    transferToday: session.transferDay === dayKey() ? session.transferAmount : 0,
    withdrawalToday: session.withdrawalDay === dayKey() ? session.withdrawalAmount : 0,
    sequence: { ...session.sequence },
    /**
     * Super combo en attente de validation : le solde est négatif, le joueur
     * doit passer par le service client avant de pouvoir le valider.
     */
    pendingCombo: session.pendingCombo
      ? {
          tierId: session.pendingCombo.tierId,
          stake: round2(session.pendingCombo.stake),
          profit: round2(session.pendingCombo.profit),
          payout: round2(session.pendingCombo.payout),
          triggeredAt: session.pendingCombo.triggeredAt,
        }
      : null,
    payout: payoutView(session),
    requests: session.requests.map((r) => ({ ...r })),
    messages: session.messages.map((m) => ({ ...m })),
    limits: {
      dailyTransfer: config.limits.dailyTransfer,
      dailyWithdrawal: config.limits.dailyWithdrawal,
      maxNegative: config.limits.maxNegative,
      minBalanceToPlay: config.limits.minBalanceToPlay,
      maxWin: { ...config.limits.maxWin },
    },
  }
}

export function confirmAge(session: GameSession) {
  session.ageConfirmed = true
}

export function selfExclude(session: GameSession, durationMs: number) {
  const max = 30 * 24 * 60 * 60 * 1000
  const ms = Math.min(Math.max(durationMs, 60_000), max)
  session.excludedUntil = Date.now() + ms
  // Un emprunt ne peut pas servir à jouer : on coupe aussi la séquence.
  session.sequence.active = false
}

export function transfer(session: GameSession, amount: number) {
  const config = getConfig()
  if (session.pendingCombo) {
    throw new GameError(
      'COMBO_PENDING',
      'Un super combo est en attente de validation : seul le service client peut remettre votre solde à positif.',
    )
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new GameError('AMOUNT_INVALID', 'Montant de transfert invalide.')
  }

  const today = dayKey()
  if (session.transferDay !== today) {
    session.transferDay = today
    session.transferAmount = 0
  }

  const remaining = config.limits.dailyTransfer - session.transferAmount
  if (remaining <= 0) {
    throw new GameError(
      'TRANSFER_LIMIT',
      `Plafond de transfert de ${config.limits.dailyTransfer} USDC atteint sur 24 h.`,
    )
  }
  if (amount > remaining) {
    throw new GameError(
      'TRANSFER_LIMIT',
      `Plafond de transfert de ${config.limits.dailyTransfer} USDC atteint sur 24 h.`,
    )
  }

  const usdc = session.wallet.find((h) => h.symbol === 'USDC')
  if (!usdc || usdc.valueUsdc < amount) {
    throw new GameError('WALLET_EMPTY', 'Solde USDC insuffisant dans votre portefeuille.')
  }

  usdc.valueUsdc -= amount
  usdc.amount -= amount
  session.balance += amount
  session.transferAmount += amount

  return amount
}

export function startSequence(session: GameSession) {
  const config = getConfig()
  if (session.pendingCombo) {
    throw new GameError(
      'COMBO_PENDING',
      'Un super combo est en attente de validation : contactez le service client.',
    )
  }
  if (session.sequence.active) {
    throw new GameError('SEQUENCE_ACTIVE', 'Une séquence est déjà en cours.')
  }
  if (session.balance < config.limits.minBalanceToPlay) {
    throw new GameError('BALANCE_LOW', 'Solde insuffisant pour ouvrir une séquence.')
  }
  session.sequence = {
    active: true,
    spinsDone: 0,
    spinsTotal: config.sequence.spins,
    staked: 0,
    completed: session.sequence.completed,
  }
}

export type SpinOutcome = {
  result: SpinResult
  balance: number
  heat: number
  /** Mise engagée sur le tour. */
  stake: number
  /** Profit de super combo versé, en USDC. */
  profit: number
  /** Profit de fin de séquence versé, en USDC. */
  sequenceBonus: number
  /** Le gain a été plafonné. */
  capped: boolean
  /** Un combo offert a été consommé. */
  creditUsed: boolean
  /**
   * Le super combo a porté le solde dans le négatif : gain et profit sont en
   * attente de validation par le service client.
   */
  pending: boolean
  /** La séquence vient de se terminer. */
  sequenceCompleted: boolean
  /** Un combo offert a été crédité en fin de séquence. */
  creditGranted: boolean
  comboCredits: number
}

/**
 * Palier joué sur ce tour : soit le joueur l'a choisi, soit le super combo
 * entre en action tout seul au tour prévu par l'administration.
 */
function resolveTier(
  session: GameSession,
  requested?: string,
): { tierId?: string; automatic: boolean } {
  if (requested) return { tierId: requested, automatic: false }
  const nextTurn = session.sequence.spinsDone + 1
  const scheduled = session.scheduledCombo
  if (scheduled && scheduled.turn === nextTurn) {
    return { tierId: scheduled.tierId, automatic: true }
  }
  const config = getConfig()
  if (config.combo.triggerTurn > 0 && config.combo.triggerTurn === nextTurn) {
    return { tierId: config.combo.triggerTier, automatic: true }
  }
  return { automatic: false }
}

export function playSpin(session: GameSession, tierId?: string): SpinOutcome {
  const config = getConfig()
  const now = Date.now()

  if (!session.ageConfirmed) {
    throw new GameError('AGE_REQUIRED', 'Confirmation 18+ requise.')
  }
  if (session.excludedUntil > now) {
    throw new GameError('EXCLUDED', 'Auto-exclusion active.')
  }
  if (session.pendingCombo) {
    throw new GameError(
      'COMBO_PENDING',
      'Un super combo est en attente de validation : contactez le service client pour remettre votre solde à positif.',
    )
  }
  if (!session.sequence.active) {
    throw new GameError('NO_SEQUENCE', 'Démarrez une séquence pour jouer.')
  }
  if (session.balance < config.limits.minBalanceToPlay) {
    throw new GameError(
      'BALANCE_LOW',
      'Solde insuffisant pour jouer ce tour. Transférez des USDC depuis votre portefeuille.',
    )
  }

  const balanceBefore = session.balance
  const { tierId: effectiveTierId, automatic } = resolveTier(session, tierId)
  const tier = effectiveTierId ? findTier(effectiveTierId) : undefined
  if (effectiveTierId && !tier) {
    throw new GameError('TIER_UNKNOWN', 'Palier de super combo inconnu.')
  }

  let stake = nextStake(session)
  let profit = 0
  let scale = 1
  let creditUsed = false

  if (tier) {
    // Un combo déclenché par l'administration n'exige pas la jauge pleine :
    // c'est lui qui décide du moment.
    if (!automatic && session.heat < config.combo.heatRequired) {
      throw new GameError(
        'HEAT_LOW',
        `Jauge de chaleur à ${session.heat}/${config.combo.heatRequired}.`,
      )
    }
    if (balanceBefore < config.combo.minBalance) {
      throw new GameError('BALANCE_LOW', 'Solde insuffisant pour un super combo.')
    }

    // Mise du palier : part du solde ou montant fixe, plus le montant
    // supplémentaire qui porte le solde dans le négatif.
    const engaged = round2(resolveAmount(tier.stake, balanceBefore) + tier.extraStake)
    stake = engaged
    // Le profit du palier est exprimé en part de la mise engagée : le palier
    // reste ainsi neutre en espérance, quels que soient les réglages.
    profit = round2(resolveAmount(tier.profit, engaged))
    // Échelle de paiement : elle traduit le RTP visé du palier.
    scale = tier.rtp / REFERENCE_RTP

    // Un combo offert par l'administration dispense de la mise.
    if (session.comboCredits > 0) {
      session.comboCredits -= 1
      creditUsed = true
      stake = 0
    }
    session.heat = 0
  }

  if (balanceBefore - stake < -config.limits.maxNegative) {
    throw new GameError('BALANCE_LOW', 'Plafond de solde négatif atteint.')
  }

  // La mise est engagée : le solde part en négatif du montant du palier.
  session.balance = round2(session.balance - stake)

  const result = spin(session.rng, stake, scale)

  // Plafond de gain : un tour ne peut jamais rapporter plus que ce que
  // l'administration a fixé.
  const cap = resolveAmount(config.limits.maxWin, balanceBefore)
  let payout = result.payout
  let capped = false
  if (cap > 0 && payout > cap) {
    payout = cap
    capped = true
  }

  // Un solde négatif après un super combo suspend la partie : le joueur doit
  // passer par le service client. Gain et profit restent en attente.
  let pending = false
  if (tier && session.balance < 0) {
    pending = true
    session.pendingCombo = {
      tierId: tier.id,
      stake,
      profit,
      payout: round2(payout),
      result: { ...result, payout: round2(payout) },
      triggeredAt: Date.now(),
    }
  } else {
    session.balance = round2(session.balance + payout + profit)
  }

  // La séquence avance.
  session.sequence.spinsDone += 1
  session.sequence.staked = round2(session.sequence.staked + stake)
  if (!tier) {
    session.heat = Math.min(config.combo.heatRequired, session.heat + result.heatGain)
  }

  // Fin de séquence : le profit de fin, puis un éventuel combo offert.
  let sequenceBonus = 0
  let sequenceCompleted = false
  let creditGranted = false
  if (session.sequence.spinsDone >= session.sequence.spinsTotal) {
    // Profit de fin de séquence : exprimé en part des mises de la séquence.
    sequenceBonus = round2(resolveAmount(config.sequence.bonus, session.sequence.staked))
    session.balance = round2(session.balance + sequenceBonus)
    session.sequence.completed += 1
    session.sequence.active = false
    sequenceCompleted = true
    if (
      config.sequence.comboCreditEvery > 0 &&
      session.sequence.completed % config.sequence.comboCreditEvery === 0
    ) {
      session.comboCredits += 1
      creditGranted = true
    }
  }

  return {
    result: { ...result, payout: round2(payout) },
    balance: session.balance,
    heat: session.heat,
    stake,
    profit,
    sequenceBonus,
    capped,
    creditUsed,
    pending,
    sequenceCompleted,
    creditGranted,
    comboCredits: session.comboCredits,
  }
}

/**
 * Attribution administrative de crédits de super combo.
 *
 * `turn` et `tierId` sont optionnels : un combo programmé entre en action au
 * tour indiqué de la séquence, avec le palier choisi par l'administration.
 */
export function grantComboCredits(
  session: GameSession,
  count: number,
  options?: { turn?: number; tierId?: ComboTierId },
) {
  const n = Math.max(1, Math.floor(count))
  session.comboCredits += n
  if (options?.turn && options.turn > 0) {
    session.scheduledCombo = {
      turn: Math.floor(options.turn),
      tierId: options.tierId ?? getConfig().combo.triggerTier,
    }
  }
  return {
    comboCredits: session.comboCredits,
    scheduledCombo: session.scheduledCombo,
  }
}

/**
 * Validation d'un super combo en attente : le gain et le profit du palier
 * s'ajoutent au solde. Le joueur ne peut valider que si son solde a été
 * remis à positif par le service client.
 */
export function submitPendingCombo(session: GameSession) {
  const pending = session.pendingCombo
  if (!pending) {
    throw new GameError('NO_PENDING_COMBO', 'Aucun super combo en attente de validation.')
  }
  if (session.balance < 0) {
    throw new GameError(
      'BALANCE_NEGATIVE',
      'Votre solde doit être remis à positif par le service client avant de valider le super combo.',
    )
  }
  session.balance = round2(session.balance + pending.payout + pending.profit)
  session.pendingCombo = null
  return {
    balance: session.balance,
    profit: pending.profit,
    payout: pending.payout,
    result: pending.result,
  }
}

/**
 * Résolution administrative : le service client remet le solde à positif.
 * C'est la seule action qui débloque la validation du super combo.
 */
export function resolveNegativeBalance(session: GameSession, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new GameError('AMOUNT_INVALID', 'Montant de remise à positif invalide.')
  }
  session.balance = round2(session.balance + amount)
  return { balance: session.balance, pending: Boolean(session.pendingCombo) }
}

/** Catalogue des symboles, pour l'affichage front. */
export function symbolCatalog() {
  return SYMBOL_IDS.map((id) => {
    const def = SYMBOL_DEFS[id]
    return {
      id: def.id,
      label: def.label,
      color: def.color,
      p: def.p,
      pays: def.pays,
      scatter: Boolean(def.scatter),
    }
  })
}

export type { Grid, Amount, PendingCombo }
