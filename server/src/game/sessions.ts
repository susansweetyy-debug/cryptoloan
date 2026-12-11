/**
 * Sessions de jeu.
 *
 * L'état sensible (solde, portefeuille, chaleur, séquence, crédits combo,
 * payout, demandes de retrait/dépôt, messages du support) vit côté serveur :
 * le navigateur ne détient que l'identifiant de session.
 *
 * Le magasin est en mémoire, avec une durée de vie glissante — à brancher sur
 * Supabase pour un déploiement multi-instance.
 */

import { createRng } from './math.js'
import type { ComboTierId } from './config.js'
import type { SpinResult } from './math.js'

export type Holding = {
  symbol: string
  amount: number
  valueUsdc: number
  stable?: boolean
}

/**
 * Super combo engagé dont le solde est devenu négatif : le gain et le profit
 * sont en attente jusqu'à ce que le service client remette le solde à
 * positif et que le joueur valide le combo.
 */
export type PendingCombo = {
  tierId: ComboTierId
  /** Mise engagée par le combo. */
  stake: number
  /** Profit du palier, versé à la validation. */
  profit: number
  /** Gain du tour de combo, versé à la validation. */
  payout: number
  /** Résultat du tour (grille, lignes gagnantes). */
  result: SpinResult
  /** Date de déclenchement. */
  triggeredAt: number
}

/** Paramètres de payout du joueur : adresse de destination et mot de passe. */
export type PayoutSettings = {
  /** Adresse de portefeuille de destination des retraits. */
  address: string
  /** Empreinte du mot de passe de retrait (jamais stockée en clair). */
  passwordHash: string
  /** Date de dernière mise à jour. */
  updatedAt: number
}

/** Demande de dépôt ou de retrait, en attente de traitement. */
export type PaymentRequest = {
  id: string
  kind: 'deposit' | 'withdrawal'
  amount: number
  /** Adresse de destination (retrait) ou de provenance (dépôt). */
  address: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: number
  resolvedAt?: number
  note?: string
  /** Origine du mouvement : solde de jeu (game) ou ligne « Prêt » (loan). */
  source?: 'game' | 'loan'
  /** Demande de prêt associée, lorsque la source est `loan`. */
  loanApplicationId?: string
}

/**
 * Compte Supabase rattaché à la session.
 * Renseigné dès que le client présente un jeton d'accès valide.
 */
export type AccountLink = {
  id: string
  email: string
  phone: string
  linkedAt: number
}

/** Message de la messagerie du support. */
export type SupportMessage = {
  id: string
  sessionId: string
  author: 'player' | 'agent'
  text: string
  createdAt: number
}

export type GameSession = {
  id: string
  createdAt: number
  lastSeenAt: number
  /** Compte authentifié rattaché à la session (aucun si le client n'est pas connecté). */
  account: AccountLink | null
  /** Solde de jeu, en USDC. Peut être négatif. */
  balance: number
  /** Portefeuille du joueur. */
  wallet: Holding[]
  /** Chaleur accumulée. */
  heat: number
  /** 18 ans confirmés ? */
  ageConfirmed: boolean
  /** Auto-exclusion : timestamp de fin. */
  excludedUntil: number
  /** Transferts du jour : date et cumul. */
  transferDay: string
  transferAmount: number
  /** Retraits du jour : date et cumul. */
  withdrawalDay: string
  withdrawalAmount: number
  /** Nombre de super combos offerts par l'administration. */
  comboCredits: number
  /** Super combo programmé par l'administration : tour de la séquence. */
  scheduledCombo: { turn: number; tierId: ComboTierId } | null
  /** Séquence en cours. */
  sequence: {
    active: boolean
    spinsDone: number
    spinsTotal: number
    staked: number
    completed: number
    /** Catégorie attribuée à chaque tour, définie au démarrage. */
    plannedCategories: string[]
  }
  jackpot: { freeSpinsRemaining: number; freeSpinTotal: number };
  /** Combo engagé en attente de validation (solde négatif). */
  pendingCombo: PendingCombo | null
  /** Paramètres de payout du joueur. */
  payout: PayoutSettings
  /** Demandes de dépôt et de retrait. */
  requests: PaymentRequest[]
  /** Messagerie du support. */
  messages: SupportMessage[]
  /** Générateur pseudo-aléatoire de la session (non sérialisable). */
  rng: () => number
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000

const INITIAL_WALLET: Holding[] = [
  { symbol: 'USDC', amount: 1_200, valueUsdc: 1_200, stable: true },
  { symbol: 'USDT', amount: 600, valueUsdc: 600, stable: true },
  { symbol: 'BTC', amount: 0.021, valueUsdc: 730 },
  { symbol: 'ETH', amount: 0.35, valueUsdc: 470 },
  { symbol: 'SOL', amount: 12, valueUsdc: 660 },
]

const sessions = new Map<string, GameSession>()

function newId(): string {
  return `cs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function createSession(initialBalance = 120): GameSession {
  const now = Date.now()
  const session: GameSession = {
    id: newId(),
    createdAt: now,
    lastSeenAt: now,
    account: null,
    balance: initialBalance,
    wallet: INITIAL_WALLET.map((h) => ({ ...h })),
    heat: 0,
    ageConfirmed: false,
    excludedUntil: 0,
    transferDay: '',
    transferAmount: 0,
    withdrawalDay: '',
    withdrawalAmount: 0,
    comboCredits: 0,
    scheduledCombo: null,
    sequence: { active: false, spinsDone: 0, spinsTotal: 0, staked: 0, completed: 0, plannedCategories: [] },
    jackpot: { freeSpinsRemaining: 0, freeSpinTotal: 0 },
    pendingCombo: null,
    payout: { address: '', passwordHash: '', updatedAt: 0 },
    requests: [],
    messages: [],
    rng: createRng((Math.random() * 0xffffffff) >>> 0),
  }
  sessions.set(session.id, session)
  return session
}

export function getSession(id: string | undefined): GameSession | undefined {
  if (!id) return undefined
  const session = sessions.get(id)
  if (!session) return undefined
  if (Date.now() - session.lastSeenAt > SESSION_TTL_MS) {
    sessions.delete(id)
    return undefined
  }
  session.lastSeenAt = Date.now()
  return session
}

/** Session existante, ou nouvelle session créée à la demande. */
export function ensureSession(id: string | undefined): GameSession {
  return getSession(id) ?? createSession()
}

/**
 * Rattache un compte authentifié à la session.
 * Une session ne porte qu'un compte à la fois : se reconnecter avec un autre
 * compte la réaffecte.
 */
export function bindAccount(
  session: GameSession,
  account: { id: string; email: string; phone: string },
): void {
  session.account = { ...account, linkedAt: Date.now() }
}

/**
 * Détache le compte de la session (déconnexion, ou requête sans jeton).
 * Sans cela, le compte resterait rattaché après une déconnexion.
 */
export function unbindAccount(session: GameSession): void {
  session.account = null
}

/** Session portant le compte donné (administration). */
export function findSessionByAccount(accountId: string): GameSession | undefined {
  for (const session of sessions.values()) {
    if (session.account?.id === accountId) return session
  }
  return undefined
}

/** Purge des sessions expirées (appelée périodiquement). */
export function sweepSessions(): number {
  const now = Date.now()
  let removed = 0
  for (const [id, session] of sessions) {
    if (now - session.lastSeenAt > SESSION_TTL_MS) {
      sessions.delete(id)
      removed += 1
    }
  }
  return removed
}

export function sessionCount(): number {
  return sessions.size
}

/** Cherche une session par identifiant exact (administration). */
export function findSessionById(id: string): GameSession | undefined {
  return sessions.get(id)
}

/** Résumé des sessions actives (administration). */
export function listSessions() {
  return [...sessions.values()]
    .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
    .map((s) => ({
      id: s.id,
      balance: Math.round(s.balance * 100) / 100,
      heat: s.heat,
      /** Compte rattaché à la session, s'il y en a un. */
      account: s.account ? { id: s.account.id, email: s.account.email, phone: s.account.phone } : null,
      ageConfirmed: s.ageConfirmed,
      comboCredits: s.comboCredits,
      scheduledCombo: s.scheduledCombo,
      pendingCombo: s.pendingCombo
        ? {
            tierId: s.pendingCombo.tierId,
            stake: Math.round(s.pendingCombo.stake * 100) / 100,
            profit: Math.round(s.pendingCombo.profit * 100) / 100,
            payout: Math.round(s.pendingCombo.payout * 100) / 100,
            triggeredAt: s.pendingCombo.triggeredAt,
          }
        : null,
      sequence: {
        active: s.sequence.active,
        spinsDone: s.sequence.spinsDone,
        spinsTotal: s.sequence.spinsTotal,
        staked: s.sequence.staked,
        completed: s.sequence.completed,
      },
      requests: s.requests.length,
      /** Demandes de paiement en attente, avec le détail (administration). */
      pendingRequests: s.requests
        .filter((r) => r.status === 'pending')
        .map((r) => ({
          id: r.id,
          kind: r.kind,
          amount: r.amount,
          address: r.address,
          source: r.source ?? 'game',
          loanApplicationId: r.loanApplicationId,
          createdAt: r.createdAt,
        })),
      messages: s.messages.length,
      lastSeenAt: s.lastSeenAt,
    }))
}
