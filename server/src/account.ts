/**
 * Compte authentifié (Supabase Auth).
 *
 * Le front détient le jeton d'accès Supabase ; l'API le vérifie avant de
 * lier un compte à la session applicative. Une session non authentifiée reste
 * utilisable pour les aperçus, mais les demandes de prêt exigent un compte ; dès
 * qu'il se connecte, la session porte son identité.
 */

import type { Request } from 'express'
import { supabase } from './supabase.js'

/** Identité d'un compte, telle que l'API la connaît. */
export type AuthAccount = {
  id: string
  email: string
  phone: string
}

/** Jeton vérifié, mis en cache quelques minutes pour ne pas multiplier les appels. */
type CachedAccount = { account: AuthAccount; verifiedAt: number }

const CACHE_TTL_MS = 5 * 60 * 1000
const CACHE_MAX_ENTRIES = 100

const cache = new Map<string, CachedAccount>()

/** Extrait le jeton Bearer de l'en-tête Authorization. */
export function readBearerToken(req: Request): string | undefined {
  const header = req.header('authorization')
  if (!header) return undefined
  const [scheme, ...rest] = header.split(' ')
  if (!scheme || scheme.toLowerCase() !== 'bearer') return undefined
  const token = rest.join(' ').trim()
  return token || undefined
}

function cacheAccount(token: string, account: AuthAccount): void {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value
    if (oldest) cache.delete(oldest)
  }
  cache.set(token, { account, verifiedAt: Date.now() })
}

/**
 * Numéro au format E.164.
 * Supabase stocke le téléphone sans le « + » : on le rétablit pour que
 * l'affichage reste identique à ce que le client a saisi.
 */
function normalizePhone(value: string): string {
  const digits = value.replace(/[^\d]/g, '')
  if (!digits) return ''
  return `+${digits}`
}

/**
 * Vérifie un jeton d'accès Supabase et renvoie le compte correspondant.
 * Renvoie `null` si le jeton est invalide ou expiré : dans ce cas, la requête
 * reste simplement anonyme.
 */
export async function verifyAccessToken(token: string): Promise<AuthAccount | null> {
  const cached = cache.get(token)
  if (cached && Date.now() - cached.verifiedAt < CACHE_TTL_MS) {
    return cached.account
  }

  try {
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data?.user) {
      cache.delete(token)
      return null
    }

    const user = data.user
    const metadata = (user.user_metadata ?? {}) as Record<string, unknown>
    const metadataPhone = typeof metadata.phone_number === 'string' ? metadata.phone_number : ''

    const account: AuthAccount = {
      id: user.id,
      email: user.email ?? '',
      phone: normalizePhone(
        typeof user.phone === 'string' && user.phone ? user.phone : metadataPhone,
      ),
    }

    cacheAccount(token, account)

    // La colonne users.phone reste vide tant que le numéro n'a été transmis
    // que dans les métadonnées d'inscription : on la complète une fois.
    if (!user.phone && account.phone) {
      void syncPhone(user.id, account.phone)
    }

    return account
  } catch {
    return null
  }
}

/** Report du numéro de téléphone sur la colonne users.phone (best effort). */
async function syncPhone(userId: string, phone: string): Promise<void> {
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return
  try {
    await supabase.auth.admin.updateUserById(userId, { phone })
  } catch {
    // Échec non bloquant : le numéro reste dans les métadonnées.
  }
}
