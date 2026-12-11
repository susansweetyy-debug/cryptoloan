/**
 * Utilitaires HTTP partagés par les routes.
 *
 * La session de jeu est identifiée par un cookie `cl_session`. Si la requête
 * porte aussi un jeton Supabase valide, le compte est lié à cette session :
 * les demandes de prêt suivent alors le compte, et pas seulement le navigateur.
 */

import type { Request, Response, NextFunction } from 'express'
import { env } from './env.js'
import { readBearerToken, verifyAccessToken } from './account.js'
import { GameError } from './game/engine.js'
import { PaymentError } from './game/payments.js'
import { bindAccount, ensureSession, unbindAccount, type GameSession } from './game/sessions.js'
import { DocumentError } from './loan/documents.js'
import { LoanError } from './loan/grid.js'

export const SESSION_COOKIE = 'cl_session'

/** Lit un cookie de la requête. */
export function readCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.cookie
  if (!raw) return undefined
  for (const part of raw.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

/**
 * Session de la requête (créée si nécessaire) et, le cas échéant, compte
 * authentifié rattaché à cette session.
 */
export async function withSession(req: Request, res: Response): Promise<GameSession> {
  const existing = res.locals.session as GameSession | undefined
  if (existing) return existing

  const session = ensureSession(readCookie(req, SESSION_COOKIE))
  res.cookie(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  })
  res.locals.session = session

  const token = readBearerToken(req)
  if (token) {
    const account = await verifyAccessToken(token)
    if (account) bindAccount(session, account)
    // Jeton invalide : la session redevient anonyme.
    else unbindAccount(session)
  } else {
    // Aucune session Supabase : le compte n'est plus rattaché (déconnexion).
    unbindAccount(session)
  }

  return session
}

/**
 * Session déjà résolue par le middleware : aucune vérification réseau ici.
 * Le repli sert aux routes qui n'ont pas passé par le middleware.
 */
export function sessionOf(req: Request, res: Response): GameSession {
  const existing = res.locals.session as GameSession | undefined
  if (existing) return existing

  const session = ensureSession(readCookie(req, SESSION_COOKIE))
  res.cookie(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  })
  res.locals.session = session
  return session
}

/**
 * Enveloppe d'erreur : les messages métier sont déjà lisibles par le client,
 * le reste part vers le gestionnaire d'erreurs d'Express.
 */
export function handle(fn: (req: Request, res: Response) => void | Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve()
      .then(() => fn(req, res))
      .catch((error) => {
        if (
          error instanceof GameError ||
          error instanceof PaymentError ||
          error instanceof LoanError ||
          error instanceof DocumentError
        ) {
          res.status(error.status).json({ error: error.message, code: error.code })
          return
        }
        next(error)
      })
  }
}
