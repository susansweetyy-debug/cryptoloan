/**
 * Client du jeu « Crypto Jackpot ».
 *
 * Toute la logique de jeu (tours, soldes, séquences, paliers de super combo)
 * est exécutée par le serveur : le front ne fait qu'afficher l'état reçu et
 * déclencher les actions. Le cookie de session identifie le joueur.
 *
 * La mise n'est pas choisie par le joueur : le serveur la calcule (part du
 * solde ou montant fixé par l'administration) et la renvoie dans l'état.
 */
import { apiFetch } from './api'
import { getLocale, getLocaleTag } from '../i18n/current'
import type { Locale } from '../i18n/types'

export type ComboTierId = 'mini' | 'minor' | 'major' | 'grand'

export type CombinationCategory = {
  id: string
  label: string
  kind: 'standard' | 'bonus' | 'super_combo'
  count: number
  profit: number | null
  turns: number[]
  cost: number
}

export type JackpotAdminConfig = {
  freeSpins: 4 | 5
  triggerSymbol: 'CROWN'
  triggerCount: number
  coinValues: Record<'BTC' | 'USDC' | 'DOGE' | 'ETH' | 'SOL' | 'XRP', number>
}

/** Un montant : part du solde du joueur, ou montant fixe en USDC. */
export type Amount = {
  mode: 'percent' | 'fixed'
  percent: number
  fixed: number
}

export type ComboTier = {
  id: ComboTierId
  label: string
  /** Mise engagée par le super combo. */
  stake: Amount
  /** Montant supplémentaire : il porte le solde dans le négatif. */
  extraStake: number
  /** Profit versé par le super combo. */
  profit: Amount
  /** RTP visé du tour de super combo. */
  rtp: number
}

export type SupportChannel = {
  id: 'whatsapp' | 'telegram' | 'email' | 'signal'
  label: string
  value: string
  url: string
}

export type GameConfig = {
  /** Mise automatique de chaque tour. */
  stake: Amount
  sequence: {
    spins: number
    bonus: Amount
    comboCreditEvery: number
    categories: CombinationCategory[]
  }
  jackpot: JackpotAdminConfig
  combo: {
    minBalance: number
    heatRequired: number
    /** Tour de la séquence où le super combo entre en action (0 = manuel). */
    triggerTurn: number
    /** Palier du super combo déclenché automatiquement. */
    triggerTier: ComboTierId
    tiers: ComboTier[]
  }
  limits: {
    dailyTransfer: number
    dailyWithdrawal: number
    maxNegative: number
    minBalanceToPlay: number
    maxWin: Amount
  }
  /** Canaux de support affichés au joueur. */
  support: {
    channels: SupportChannel[]
  }
}

export type SymbolInfo = {
  id: string
  label: string
  color: string
  p: number
  pays: readonly number[] | null
  scatter: boolean
}

export type Holding = {
  symbol: string
  amount: number
  valueUsdc: number
  stable?: boolean
}

export type SessionState = {
  sessionId: string
  balance: number
  wallet: Holding[]
  heat: number
  /** Mise automatique du prochain tour. */
  stake: number
  ageConfirmed: boolean
  excludedUntil: number
  comboCredits: number
  transferToday: number
  withdrawalToday: number
  sequence: {
    active: boolean
    spinsDone: number
    spinsTotal: number
    staked: number
    completed: number
  }
  jackpot: { freeSpinsRemaining: number }
  /** Super combo en attente : le solde est négatif, le service client doit intervenir. */
  pendingCombo: {
    tierId: ComboTierId
    stake: number
    profit: number
    payout: number
    triggeredAt: number
  } | null
  /** Paramètres de payout du joueur. */
  payout: {
    address: string
    configured: boolean
    updatedAt: number
  }
  /** Demandes de dépôt et de retrait. */
  requests: PaymentRequest[]
  /** Messagerie du support. */
  messages: SupportMessage[]
  limits: GameConfig['limits']
}

export type PaymentRequest = {
  id: string
  kind: 'deposit' | 'withdrawal'
  amount: number
  address: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: number
  resolvedAt?: number
  note?: string
}

export type SupportMessage = {
  id: string
  sessionId: string
  author: 'player' | 'agent'
  text: string
  createdAt: number
}

export type WinLine = {
  symbol: string
  count: number
  ways: number
  payout: number
  positions: { reel: number; row: number }[]
}

export type SpinOutcome = {
  result: {
    grid: string[][]
    wins: WinLine[]
    scatterCount: number
    totalMultiplier: number
    payout: number
    heatGain: number
  }
  balance: number
  heat: number
  /** Mise engagée sur le tour. */
  stake: number
  /** Profit de super combo versé. */
  profit: number
  /** Profit de fin de séquence versé. */
  sequenceBonus: number
  /** Le gain a été plafonné. */
  capped: boolean
  creditUsed: boolean
  /** Le super combo est en attente de validation par le service client. */
  pending: boolean
  sequenceCompleted: boolean
  creditGranted: boolean
  comboCredits: number
  categoryId: string
  combinationId: string
  freeSpin: boolean
  freeSpinsRemaining: number
  freeSpinTotal: number
  jackpotCoins: { symbol: string; amount: number; reel: number; row: number }[]
  session: SessionState
}

const OPTIONS = { credentials: 'include' as RequestCredentials }

export async function fetchGameConfig(): Promise<{
  config: GameConfig
  symbols: SymbolInfo[]
}> {
  return apiFetch('/api/game/config', OPTIONS)
}

export async function fetchSession(): Promise<SessionState> {
  const { session } = await apiFetch<{ session: SessionState }>('/api/game/session', OPTIONS)
  return session
}

export async function confirmAge(): Promise<SessionState> {
  const { session } = await apiFetch<{ session: SessionState }>('/api/game/age', {
    ...OPTIONS,
    method: 'POST',
  })
  return session
}

export async function transferFunds(amount: number): Promise<SessionState> {
  const { session } = await apiFetch<{ session: SessionState }>('/api/game/transfer', {
    ...OPTIONS,
    method: 'POST',
    body: { amount },
  })
  return session
}

export async function startSequence(): Promise<SessionState> {
  const { session } = await apiFetch<{ session: SessionState }>('/api/game/sequence/start', {
    ...OPTIONS,
    method: 'POST',
  })
  return session
}

export async function playSpin(): Promise<SpinOutcome> {
  return apiFetch<SpinOutcome>('/api/game/spin', {
    ...OPTIONS,
    method: 'POST',
    body: {},
  })
}

export async function selfExclude(durationMs: number): Promise<SessionState> {
  const { session } = await apiFetch<{ session: SessionState }>('/api/game/self-exclude', {
    ...OPTIONS,
    method: 'POST',
    body: { durationMs },
  })
  return session
}

/** Validation d'un super combo en attente (solde remis à positif). */
export async function submitPendingCombo(): Promise<{
  balance: number
  profit: number
  payout: number
  session: SessionState
}> {
  return apiFetch('/api/game/combo/submit', { ...OPTIONS, method: 'POST' })
}

/** Paramètres de payout : adresse de destination et mot de passe de retrait. */
export async function savePayoutSettings(
  address: string,
  password: string,
): Promise<{ payout: SessionState['payout']; session: SessionState }> {
  return apiFetch('/api/game/payout', {
    ...OPTIONS,
    method: 'PUT',
    body: { address, password },
  })
}

/** Demande de retrait : le montant est réservé sur le solde. */
export async function requestWithdrawal(
  amount: number,
  password: string,
): Promise<{ request: PaymentRequest; session: SessionState }> {
  return apiFetch('/api/game/withdraw', {
    ...OPTIONS,
    method: 'POST',
    body: { amount, password },
  })
}

/** Demande de dépôt : traitée par l'administration. */
export async function requestDeposit(amount: number): Promise<{
  request: PaymentRequest
  session: SessionState
}> {
  return apiFetch('/api/game/deposit', { ...OPTIONS, method: 'POST', body: { amount } })
}

/** Message au service client. */
export async function sendSupportMessage(text: string): Promise<{
  message: SupportMessage
  messages: SupportMessage[]
}> {
  return apiFetch('/api/game/support/message', {
    ...OPTIONS,
    method: 'POST',
    body: { text },
  })
}

/** Historique de la messagerie du support. */
export async function fetchSupportMessages(): Promise<{ messages: SupportMessage[] }> {
  return apiFetch('/api/game/support/messages', OPTIONS)
}

/** Résout un montant côté client, pour les aperçus d'interface. */
export function resolveAmount(amount: Amount, balance: number): number {
  if (!amount) return 0
  if (amount.mode === 'fixed') return amount.fixed
  return Math.max(0, balance) * amount.percent
}

/**
 * Mise engagée par un palier de super combo : part du solde, plus le montant
 * supplémentaire qui porte le solde dans le négatif.
 */
export function resolveTierStake(tier: ComboTier, balance: number): number {
  return resolveAmount(tier.stake, balance) + tier.extraStake
}

/**
 * Profit d'un palier : exprimé en part de la mise engagée, pas du solde.
 */
export function resolveTierProfit(tier: ComboTier, balance: number): number {
  return resolveAmount(tier.profit, resolveTierStake(tier, balance))
}

/** Libellé court d'un montant : « 55 % of the balance », « 5 % of the sequence bets » ou « 25 USDC ». */
export function describeAmount(amount: Amount, reference: 'solde' | 'mises' = 'solde'): string {
  if (!amount) return '—'
  if (amount.mode === 'fixed') return `${amount.fixed} USDC`
  const pct = amount.percent * 100
  const rounded = Math.round(pct * 10) / 10
  const label =
    reference === 'mises'
      ? AMOUNT_REFERENCE_LABEL.mises[getLocale()]
      : AMOUNT_REFERENCE_LABEL.solde[getLocale()]
  return `${new Intl.NumberFormat(getLocaleTag()).format(rounded)} % ${label}`
}

/** Libellés du montant, dans les quatre langues du produit. */
const AMOUNT_REFERENCE_LABEL: Record<'solde' | 'mises', Record<Locale, string>> = {
  solde: {
    en: 'of the balance',
    fr: 'du solde',
    es: 'del saldo',
    de: 'des Guthabens',
  },
  mises: {
    en: 'of the sequence bets',
    fr: 'des mises de la séquence',
    es: 'de las apuestas de la secuencia',
    de: 'der Einsatzspiele der Sequenz',
  },
}
