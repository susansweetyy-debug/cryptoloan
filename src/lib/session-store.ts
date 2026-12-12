/**
 * Jeton de session partagé.
 *
 * Au chargement d'une page, l'état de la session Supabase n'est connu qu'après
 * une lecture asynchrone. Les appels à l'API attendent donc ce jeton plutôt que
 * de partir sans lui : sans cela, la première requête arriverait côté serveur
 * sans identité, et le compte ne serait pas rattaché à la session applicative.
 */

let currentToken: string | null = null
let ready = false
let waiters: Array<(token: string | null) => void> = []

/** Publie le jeton courant (null si le client n'est pas connecté). */
export function setSessionToken(token: string | null): void {
  currentToken = token
  ready = true
  const pending = waiters
  waiters = []
  for (const resolve of pending) resolve(token)
}

/**
 * Jeton de session, résolu dès qu'il est connu.
 * Renvoie `null` si le client n'est pas connecté.
 */
export function getSessionToken(): Promise<string | null> {
  if (ready) return Promise.resolve(currentToken)
  return new Promise((resolve) => {
    waiters.push(resolve)
  })
}
