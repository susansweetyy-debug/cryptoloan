import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export type Holding = { symbol: string; amount: number; valueUsdc: number; stable?: boolean }
export type AccountLink = { id: string; email: string; phone: string; linkedAt: number }
export type PayoutSettings = { methodId: string; address: string; passwordHash: string; updatedAt: number }
export type PaymentRequest = {
  id: string; kind: 'withdrawal'; amount: number; address: string
  status: 'pending' | 'approved' | 'rejected'; createdAt: number; resolvedAt?: number; note?: string
  loanApplicationId?: string
}
export type UserSession = {
  id: string; createdAt: number; lastSeenAt: number; account: AccountLink | null
  /** Existing portfolio model is retained for collateral valuation. */
  wallet: Holding[]; payout: PayoutSettings; requests: PaymentRequest[]
}

const TTL = 24 * 60 * 60 * 1000
const sessions = new Map<string, UserSession>()
const makeId = () => `cl_${Date.now().toString(36)}_${randomBytes(5).toString('hex')}`

export function createSession(): UserSession {
  const now = Date.now()
  const session: UserSession = {
    id: makeId(), createdAt: now, lastSeenAt: now, account: null,
    // No demo funds: collateral is unavailable until a real custody/verification
    // flow is configured for the account.
    wallet: [],
    payout: { methodId: 'crypto-wallet', address: '', passwordHash: '', updatedAt: 0 }, requests: [],
  }
  sessions.set(session.id, session)
  return session
}
export function getSession(id?: string): UserSession | undefined {
  if (!id) return undefined
  const session = sessions.get(id)
  if (!session) return undefined
  if (Date.now() - session.lastSeenAt > TTL) { sessions.delete(id); return undefined }
  session.lastSeenAt = Date.now()
  return session
}
export const ensureSession = (id?: string) => getSession(id) ?? createSession()
export function bindAccount(session: UserSession, account: { id: string; email: string; phone: string }) {
  session.account = { ...account, linkedAt: Date.now() }
}
export function unbindAccount(session: UserSession) { session.account = null }
export function findSessionById(id: string) { return sessions.get(id) }
export function sweepSessions() {
  let removed = 0
  for (const [id, session] of sessions) if (Date.now() - session.lastSeenAt > TTL) { sessions.delete(id); removed++ }
  return removed
}

export class PayoutError extends Error {
  constructor(public code: string, message: string, public status = 400) { super(message) }
}
function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
}
function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const candidate = scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && timingSafeEqual(candidate, expected)
}
export function payoutView(session: UserSession) {
  return { address: session.payout.address, configured: Boolean(session.payout.address && session.payout.passwordHash), updatedAt: session.payout.updatedAt }
}
export function setPayoutSettings(session: UserSession, methodId: string, address: string, password: string) {
  const clean = String(address ?? '').trim()
  if (!methodId || methodId.length > 80 || clean.length < 3 || clean.length > 200 || /[\u0000-\u001f]/.test(clean)) throw new PayoutError('ADDRESS_INVALID', 'Coordonnée de versement invalide.')
  if (typeof password !== 'string' || password.length < 8) throw new PayoutError('PASSWORD_TOO_SHORT', 'Le mot de passe de retrait doit contenir au moins 8 caractères.')
  if (password.length > 200) throw new PayoutError('PASSWORD_TOO_LONG', 'Mot de passe de retrait trop long.')
  session.payout = { methodId, address: clean, passwordHash: hashPassword(password), updatedAt: Date.now() }
  return payoutView(session)
}
export function authorizePayout(session: UserSession, password: string) {
  if (!session.payout.address || !session.payout.passwordHash) throw new PayoutError('PAYOUT_NOT_SET', 'Configurez un moyen de versement dans les réglages de votre compte.')
  if (!verifyPassword(String(password ?? ''), session.payout.passwordHash)) throw new PayoutError('PASSWORD_INVALID', 'Mot de passe de retrait incorrect.')
  return { methodId: session.payout.methodId, address: session.payout.address }
}
export function requestLoanWithdrawal(session: UserSession, amount: number, password: string, loanApplicationId: string): PaymentRequest {
  if (!session.payout.address || !session.payout.passwordHash) throw new PayoutError('PAYOUT_NOT_SET', 'Renseignez votre adresse de portefeuille et votre mot de passe de retrait.')
  if (!verifyPassword(String(password ?? ''), session.payout.passwordHash)) throw new PayoutError('PASSWORD_INVALID', 'Mot de passe de retrait incorrect.')
  if (!Number.isFinite(amount) || amount <= 0) throw new PayoutError('AMOUNT_INVALID', 'Montant de retrait invalide.')
  const request: PaymentRequest = { id: `req_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`, kind: 'withdrawal', amount, address: session.payout.address, status: 'pending', createdAt: Date.now(), loanApplicationId }
  session.requests.unshift(request)
  return request
}
