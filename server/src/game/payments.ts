/**
 * Payout, retraits, dépôts et messagerie du support.
 *
 * Règles :
 *   - le joueur renseigne son adresse de destination et un mot de passe de
 *     retrait ; le mot de passe n'est jamais stocké en clair (scrypt + sel) ;
 *   - un retrait réserve immédiatement le montant sur le solde de jeu ;
 *   - un dépôt crée une demande en attente : le crédit se fait à
 *     l'approbation de l'administration (crédit du portefeuille USDC) ;
 *   - la messagerie du support relie le joueur à l'administration, avec
 *     réponse possible.
 */

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { getConfig } from './config.js'
import { restoreFrozenAmount } from '../loan/applications.js'
import type { GameSession, PaymentRequest, SupportMessage } from './sessions.js'

export class PaymentError extends Error {
  status: number
  code: string

  constructor(code: string, message: string, status = 400) {
    super(message)
    this.code = code
    this.status = status
  }
}

/* ── Mot de passe de retrait ──────────────────────────────────────── */

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password: string, stored: string): boolean {
  if (!stored) return false
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const candidate = scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  if (candidate.length !== expected.length) return false
  return timingSafeEqual(candidate, expected)
}

/* ── Paramètres de payout ─────────────────────────────────────────── */

const ADDRESS_PATTERN = /^[A-Za-z0-9:_\-]{10,128}$/

/**
 * Enregistre (ou met à jour) l'adresse de destination et le mot de passe de
 * retrait du joueur.
 */
export function setPayoutSettings(
  session: GameSession,
  address: string,
  password: string,
): { address: string; updatedAt: number } {
  const clean = String(address ?? '').trim()
  if (!ADDRESS_PATTERN.test(clean)) {
    throw new PaymentError(
      'ADDRESS_INVALID',
      'Adresse de portefeuille invalide : 10 à 128 caractères alphanumériques.',
    )
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new PaymentError(
      'PASSWORD_TOO_SHORT',
      'Le mot de passe de retrait doit contenir au moins 8 caractères.',
    )
  }
  if (password.length > 200) {
    throw new PaymentError('PASSWORD_TOO_LONG', 'Mot de passe de retrait trop long.')
  }

  session.payout = {
    address: clean,
    passwordHash: hashPassword(password),
    updatedAt: Date.now(),
  }
  return { address: clean, updatedAt: session.payout.updatedAt }
}

/** Vue publique des paramètres de payout (jamais l'empreinte). */
export function payoutView(session: GameSession) {
  return {
    address: session.payout.address,
    configured: Boolean(session.payout.address && session.payout.passwordHash),
    updatedAt: session.payout.updatedAt,
  }
}

/* ── Retraits et dépôts ───────────────────────────────────────────── */

function dayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10)
}

/**
 * Demande de retrait : le montant est immédiatement réservé sur le solde.
 *
 * Deux origines :
 *   - `game` : retrait du solde de jeu, plafonné à 24 h, réservé aussitôt ;
 *   - `loan` : décaissement du montant d'un prêt — le montant vient de la
 *     ligne « Prêt » (gelée), il n'est donc ni prélevé sur le solde de jeu
 *     ni soumis au plafond de retrait du module de jeu.
 */
export function requestWithdrawal(
  session: GameSession,
  amount: number,
  password: string,
  options?: { source?: 'game' | 'loan'; loanApplicationId?: string },
): PaymentRequest {
  const config = getConfig()
  const source = options?.source === 'loan' ? 'loan' : 'game'
  if (!session.payout.address || !session.payout.passwordHash) {
    throw new PaymentError(
      'PAYOUT_NOT_SET',
      'Renseignez votre adresse de portefeuille et votre mot de passe de retrait.',
    )
  }
  if (!verifyPassword(String(password ?? ''), session.payout.passwordHash)) {
    throw new PaymentError('PASSWORD_INVALID', 'Mot de passe de retrait incorrect.')
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentError('AMOUNT_INVALID', 'Montant de retrait invalide.')
  }

  if (source === 'game') {
    const today = dayKey()
    if (session.withdrawalDay !== today) {
      session.withdrawalDay = today
      session.withdrawalAmount = 0
    }
    if (session.withdrawalAmount + amount > config.limits.dailyWithdrawal) {
      throw new PaymentError(
        'WITHDRAWAL_LIMIT',
        `Plafond de retrait de ${config.limits.dailyWithdrawal} USDC atteint sur 24 h.`,
      )
    }
    if (amount > session.balance) {
      throw new PaymentError(
        'BALANCE_LOW',
        'Solde de jeu insuffisant pour ce retrait.',
      )
    }
    session.balance = Math.round((session.balance - amount) * 100) / 100
    session.withdrawalAmount = Math.round((session.withdrawalAmount + amount) * 100) / 100
  }

  const request: PaymentRequest = {
    id: `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'withdrawal',
    amount,
    address: session.payout.address,
    status: 'pending',
    createdAt: Date.now(),
    source,
    loanApplicationId: options?.loanApplicationId,
  }
  session.requests.unshift(request)
  return request
}

/** Demande de dépôt : en attente d'approbation par l'administration. */
export function requestDeposit(session: GameSession, amount: number): PaymentRequest {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentError('AMOUNT_INVALID', 'Montant de dépôt invalide.')
  }
  const request: PaymentRequest = {
    id: `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'deposit',
    amount,
    address: session.payout.address,
    status: 'pending',
    createdAt: Date.now(),
  }
  session.requests.unshift(request)
  return request
}

/**
 * Résolution administrative d'une demande.
 *  - dépôt approuvé : le portefeuille USDC du joueur est crédité ;
 *  - retrait approuvé : les fonds sont envoyés par l'administration ;
 *  - demande refusée : un retrait est restitué au solde de jeu.
 */
export function resolvePaymentRequest(
  session: GameSession,
  requestId: string,
  status: 'approved' | 'rejected',
  note?: string,
): PaymentRequest {
  const request = session.requests.find((r) => r.id === requestId)
  if (!request) {
    throw new PaymentError('REQUEST_UNKNOWN', 'Demande introuvable.', 404)
  }
  if (request.status !== 'pending') {
    throw new PaymentError('REQUEST_CLOSED', 'Demande déjà traitée.')
  }

  request.status = status
  request.resolvedAt = Date.now()
  if (note) request.note = note

  if (status === 'approved' && request.kind === 'deposit') {
    const usdc = session.wallet.find((h) => h.symbol === 'USDC')
    if (usdc) {
      usdc.amount += request.amount
      usdc.valueUsdc += request.amount
    }
  }
  if (status === 'rejected' && request.kind === 'withdrawal') {
    if (request.source === 'loan') {
      // Décaissement de prêt refusé : le montant redevient gelé sur la
      // ligne « Prêt » du compte, il ne retourne pas au solde de jeu.
      if (request.loanApplicationId) {
        restoreFrozenAmount(request.loanApplicationId)
      }
    } else {
      session.balance = Math.round((session.balance + request.amount) * 100) / 100
    }
  }

  return request
}

/* ── Messagerie du support ────────────────────────────────────────── */

export function addSupportMessage(
  session: GameSession,
  text: string,
  author: 'player' | 'agent',
): SupportMessage {
  const clean = String(text ?? '').trim().slice(0, 2000)
  if (!clean) {
    throw new PaymentError('MESSAGE_EMPTY', 'Le message est vide.')
  }
  const message: SupportMessage = {
    id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    sessionId: session.id,
    author,
    text: clean,
    createdAt: Date.now(),
  }
  session.messages.push(message)
  return message
}

export function listSupportMessages(session: GameSession): SupportMessage[] {
  return session.messages.map((m) => ({ ...m }))
}
