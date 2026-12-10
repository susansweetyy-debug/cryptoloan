/**
 * Configuration du jeu « Cryptoloan Heat ».
 *
 * Tous les paramètres commercialement sensibles sont définis côté serveur :
 * la mise automatique, les profits des super combos, le bonus de fin de
 * séquence, les paliers, les plafonds. Le front ne reçoit que la
 * configuration publique nécessaire à l'affichage ; il ne connaît ni la
 * logique d'arbitrage, ni les mécanismes d'administration.
 *
 * Trois sources d'override, dans cet ordre de priorité :
 *   1. la configuration en mémoire, modifiée à chaud par l'API d'administration ;
 *   2. la variable d'environnement GAME_CONFIG_JSON (JSON complet ou partiel) ;
 *   3. les valeurs par défaut ci-dessous.
 */

/* ── Montants : part du solde ou montant fixe ─────────────────────── */

export type AmountMode = 'percent' | 'fixed'

/**
 * Un montant a deux origines : une part d'une référence (le solde du joueur,
 * les mises d'une séquence…), ou un montant fixe en USDC décidé par
 * l'administration. Les deux valeurs sont conservées pour que l'administration
 * puisse basculer le mode sans perdre son réglage.
 */
export type Amount = {
  mode: AmountMode
  /** Part de la référence (0 = 0 %, 1 = 100 %) lorsque mode = 'percent'. */
  percent: number
  /** Montant en USDC lorsque mode = 'fixed'. */
  fixed: number
}

/**
 * Résout un montant contre sa référence.
 * - la mise d'un tour et la mise d'un super combo : référence = le solde ;
 * - le profit d'un super combo : référence = la mise engagée par le palier ;
 * - le profit de fin de séquence : référence = les mises de la séquence.
 */
export function resolveAmount(value: Amount, reference: number): number {
  if (!value) return 0
  if (value.mode === 'fixed') return Math.max(0, value.fixed)
  return Math.max(0, reference) * value.percent
}

/* ── Paliers de super combo ───────────────────────────────────────── */

export type ComboTierId = 'mini' | 'minor' | 'major' | 'grand'

export type ComboTier = {
  id: ComboTierId
  label: string
  /** Mise engagée par le super combo : part du solde ou montant fixe. */
  stake: Amount
  /**
   * Montant supplémentaire engagé, en plus de la mise. C'est le « + » : il
   * porte le solde dans le négatif, et c'est ce montant que le joueur voit.
   */
  extraStake: number
  /** Profit versé par le super combo : part du solde ou montant fixe. */
  profit: Amount
  /**
   * RTP visé pour le tour de super combo. Le moteur en déduit l'échelle de
   * paiement appliquée à la table des gains : le palier devient plus
   * volatil à mesure que son RTP baisse.
   */
  rtp: number
}

/* ── Canaux de support ────────────────────────────────────────────── */

export type SupportChannelId = 'whatsapp' | 'telegram' | 'email' | 'signal'

export type SupportChannel = {
  id: SupportChannelId
  label: string
  /** Valeur affichée (numéro, identifiant, adresse). */
  value: string
  /** Lien de contact. */
  url: string
}

/* ── Configuration générale ──────────────────────────────────────── */

export type GameConfig = {
  /** Mise automatique de chaque tour : part du solde ou montant fixe. */
  stake: Amount
  sequence: {
    /** Nombre de tours obligatoires d'une séquence. */
    spins: number
    /** Profit de fin de séquence : part du solde ou montant fixe. */
    bonus: Amount
    /** Un combo offert tous les N séquences terminées. */
    comboCreditEvery: number
  }
  combo: {
    /** Les quatre paliers, du moins risqué au plus risqué. */
    tiers: ComboTier[]
    /** Solde minimum pour armer un super combo. */
    minBalance: number
    /** Chaleur nécessaire pour armer un super combo. */
    heatRequired: number
    /**
     * Numéro de tour de la séquence où le super combo entre en action.
     * 0 = le joueur le déclenche lui-même quand la jauge est pleine.
     */
    triggerTurn: number
    /** Palier utilisé par le super combo déclenché automatiquement. */
    triggerTier: ComboTierId
  }
  limits: {
    /** Transfert maximal vers le solde de jeu, par 24 h glissantes. */
    dailyTransfer: number
    /** Retrait maximal par 24 h glissantes. */
    dailyWithdrawal: number
    /** Profondeur maximale du solde négatif. */
    maxNegative: number
    /** Solde minimum pour jouer un tour. */
    minBalanceToPlay: number
    /** Plafond de gain d'un tour : part du solde ou montant fixe. */
    maxWin: Amount
  }
  /** Canaux de support affichés au joueur. */
  support: {
    channels: SupportChannel[]
  }
}

export const DEFAULT_CONFIG: GameConfig = {
  // Mise automatique des tours simples : une part du solde, ou un montant
  // fixé par l'administration (mode 'fixed').
  stake: { mode: 'percent', percent: 0.55, fixed: 25 },
  sequence: {
    spins: 20,
    // Profit de fin de séquence : part des mises de la séquence.
    bonus: { mode: 'percent', percent: 0.02, fixed: 50 },
    comboCreditEvery: 3,
  },
  combo: {
    tiers: [
      {
        id: 'mini',
        label: 'Mini',
        stake: { mode: 'percent', percent: 1, fixed: 0 },
        extraStake: 25,
        profit: { mode: 'percent', percent: 0.05, fixed: 0 },
        rtp: 0.95,
      },
      {
        id: 'minor',
        label: 'Minor',
        stake: { mode: 'percent', percent: 1, fixed: 0 },
        extraStake: 75,
        profit: { mode: 'percent', percent: 0.1, fixed: 0 },
        rtp: 0.9,
      },
      {
        id: 'major',
        label: 'Major',
        stake: { mode: 'percent', percent: 1, fixed: 0 },
        extraStake: 200,
        profit: { mode: 'percent', percent: 0.25, fixed: 0 },
        rtp: 0.75,
      },
      {
        id: 'grand',
        label: 'Grand',
        stake: { mode: 'percent', percent: 1, fixed: 0 },
        extraStake: 500,
        profit: { mode: 'percent', percent: 0.5, fixed: 0 },
        rtp: 0.5,
      },
    ],
    minBalance: 5,
    heatRequired: 5,
    triggerTurn: 0,
    triggerTier: 'mini',
  },
  limits: {
    dailyTransfer: 500,
    dailyWithdrawal: 500,
    maxNegative: 2_000,
    minBalanceToPlay: 1,
    // Plafond de gain d'un tour. 0 = aucun plafond : le gain suit la table
    // (×1000 la mise au maximum). Activer un plafond borne l'exposition de la
    // plateforme, mais abaisse le RTP dès que le solde du joueur dépasse le
    // plafond.
    maxWin: { mode: 'fixed', percent: 20, fixed: 0 },
  },
  support: {
    channels: [
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        value: '+33 6 00 00 00 00',
        url: 'https://wa.me/33600000000',
      },
      {
        id: 'telegram',
        label: 'Telegram',
        value: '@cryptoloan',
        url: 'https://t.me/cryptoloan',
      },
      {
        id: 'email',
        label: 'E-mail',
        value: 'support@cryptoloan.it.com',
        url: 'mailto:support@cryptoloan.it.com',
      },
      {
        id: 'signal',
        label: 'Signal',
        value: '@cryptoloan.42',
        url: 'https://signal.me/#p/cryptoloan.42',
      },
    ],
  },
}

/* ── Normalisation et fusion ──────────────────────────────────────── */

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Fusion profonde : la source écrase la cible, objet par objet. */
function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(patch) || !isPlainObject(base)) {
    return (patch === undefined ? base : (patch as T))
  }
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue
    out[key] = isPlainObject(value) && isPlainObject(out[key])
      ? deepMerge(out[key], value)
      : value
  }
  return out as T
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

/** Normalise un montant : mode valide, part bornée, montant fixe positif. */
function normalizeAmount(value: unknown, fallback: Amount, maxPercent = 10): Amount {
  if (!isPlainObject(value)) return { ...fallback }
  const mode: AmountMode = value.mode === 'fixed' ? 'fixed' : 'percent'
  return {
    mode,
    percent: clamp(value.percent, 0, maxPercent, fallback.percent),
    fixed: clamp(value.fixed, 0, Number.MAX_SAFE_INTEGER, fallback.fixed),
  }
}

function readEnvOverride(): Partial<GameConfig> {
  const raw = process.env.GAME_CONFIG_JSON
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as Partial<GameConfig>
    return isPlainObject(parsed) ? parsed : {}
  } catch {
    console.error('GAME_CONFIG_JSON illisible : configuration ignorée')
    return {}
  }
}

let current: GameConfig = deepMerge(DEFAULT_CONFIG, readEnvOverride())

export function getConfig(): GameConfig {
  return current
}

/**
 * Applique une modification administrative. La fusion est stricte, avec une
 * exception : les paliers se fusionnent **par identifiant**, pour que
 * l'administration puisse régler un seul palier sans renvoyer la liste
 * entière. Les valeurs absentes sont conservées.
 */
export function updateConfig(patch: unknown): GameConfig {
  const merged = deepMerge(current, patch)

  // Fusion des paliers par identifiant.
  const patchedTiers =
    isPlainObject(patch) && isPlainObject(patch.combo) && Array.isArray(patch.combo.tiers)
      ? patch.combo.tiers
      : null
  if (patchedTiers) {
    merged.combo.tiers = current.combo.tiers.map((tier) => {
      const update = patchedTiers.find(
        (t: unknown) => isPlainObject(t) && t.id === tier.id,
      )
      return isPlainObject(update) ? deepMerge(tier, update) : tier
    })
  }

  // Garde-fous : la configuration ne doit jamais produire un jeu incohérent.
  if (!Array.isArray(merged.combo.tiers) || merged.combo.tiers.length === 0) {
    merged.combo.tiers = current.combo.tiers
  }
  merged.sequence.spins = Math.max(1, Math.floor(merged.sequence.spins))
  merged.sequence.comboCreditEvery = Math.max(1, Math.floor(merged.sequence.comboCreditEvery))
  merged.limits.dailyTransfer = Math.max(0, merged.limits.dailyTransfer)
  merged.limits.dailyWithdrawal = Math.max(0, merged.limits.dailyWithdrawal)
  merged.limits.maxNegative = Math.max(0, merged.limits.maxNegative)
  merged.limits.minBalanceToPlay = Math.max(0, merged.limits.minBalanceToPlay)
  merged.combo.heatRequired = Math.max(1, Math.floor(merged.combo.heatRequired))
  merged.combo.minBalance = Math.max(0, merged.combo.minBalance)
  // Le tour de déclenchement doit exister dans la séquence (0 = désactivé).
  merged.combo.triggerTurn = clamp(
    merged.combo.triggerTurn,
    0,
    Math.max(1, merged.sequence.spins),
    current.combo.triggerTurn,
  )
  if (!merged.combo.tiers.some((t) => t.id === merged.combo.triggerTier)) {
    merged.combo.triggerTier = current.combo.triggerTier
  }

  merged.stake = normalizeAmount(merged.stake, current.stake, 2)
  merged.sequence.bonus = normalizeAmount(merged.sequence.bonus, current.sequence.bonus)
  merged.limits.maxWin = normalizeAmount(merged.limits.maxWin, current.limits.maxWin)

  for (const tier of merged.combo.tiers) {
    tier.stake = normalizeAmount(tier.stake, current.stake, 2)
    tier.profit = normalizeAmount(tier.profit, { mode: 'percent', percent: 0, fixed: 0 })
    tier.extraStake = clamp(tier.extraStake, 0, Number.MAX_SAFE_INTEGER, 0)
    // Un palier ne peut pas dépasser 100 % de RTP, et son profit ne peut pas
    // faire chuter le RTP du tour sous zéro.
    tier.rtp = clamp(tier.rtp, 0, 1, 0.9)
  }

  // Canaux de support : on garde uniquement les canaux connus.
  if (Array.isArray(merged.support.channels)) {
    const allowed: SupportChannelId[] = ['whatsapp', 'telegram', 'email', 'signal']
    merged.support.channels = merged.support.channels
      .filter((c) => isPlainObject(c) && allowed.includes(c.id as SupportChannelId))
      .map((c) => ({
        id: c.id as SupportChannelId,
        label: String(c.label ?? '').slice(0, 40),
        value: String(c.value ?? '').slice(0, 120),
        url: String(c.url ?? '').slice(0, 300),
      }))
  }

  current = merged
  return current
}

export function findTier(id: string): ComboTier | undefined {
  return current.combo.tiers.find((t) => t.id === id)
}

/**
 * Configuration publique : ce que le front a besoin d'afficher. Les montants
 * sont visibles (le joueur doit savoir ce qu'il engage et ce qu'il peut
 * gagner), mais rien n'expose le fonctionnement interne ni les mécanismes
 * d'administration.
 */
export function publicConfig() {
  return {
    stake: { ...current.stake },
    sequence: {
      spins: current.sequence.spins,
      bonus: { ...current.sequence.bonus },
      comboCreditEvery: current.sequence.comboCreditEvery,
    },
    combo: {
      minBalance: current.combo.minBalance,
      heatRequired: current.combo.heatRequired,
      triggerTurn: current.combo.triggerTurn,
      triggerTier: current.combo.triggerTier,
      tiers: current.combo.tiers.map((t) => ({
        id: t.id,
        label: t.label,
        stake: { ...t.stake },
        extraStake: t.extraStake,
        profit: { ...t.profit },
        rtp: t.rtp,
      })),
    },
    limits: {
      dailyTransfer: current.limits.dailyTransfer,
      dailyWithdrawal: current.limits.dailyWithdrawal,
      maxNegative: current.limits.maxNegative,
      minBalanceToPlay: current.limits.minBalanceToPlay,
      maxWin: { ...current.limits.maxWin },
    },
    support: {
      channels: current.support.channels.map((c) => ({ ...c })),
    },
  }
}
