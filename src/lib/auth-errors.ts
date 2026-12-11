/**
 * Messages d'erreur de Supabase.
 *
 * L'API d'authentification répond en anglais : on la laisse parler, mais on
 * montre au client une explication claire.
 *
 * La fonction renvoie une clé technique du dictionnaire (`account.error.*`) :
 * seul le texte final destiné au client est traduit, via `useT()`. Si aucune
 * règle ne s'applique, le message d'origine est renvoyé tel quel.
 */
export function translateAuthError(message: string): string {
  const text = message.toLowerCase()

  if (text.includes('invalid login credentials')) {
    return 'account.error.invalidCredentials'
  }
  if (text.includes('email not confirmed')) {
    return 'account.error.emailNotConfirmed'
  }
  if (text.includes('user already registered') || text.includes('already registered')) {
    return 'account.error.alreadyRegistered'
  }
  if (text.includes('password should be at least')) {
    return 'account.error.passwordTooShort'
  }
  if (text.includes('unable to validate email') || text.includes('email address')) {
    return 'account.error.invalidEmail'
  }
  if (text.includes('rate limit') || text.includes('too many') || text.includes('security purposes')) {
    return 'account.error.tooManyAttempts'
  }
  if (text.includes('fetch failed') || text.includes('network') || text.includes('failed to fetch')) {
    return 'account.error.network'
  }
  if (text.includes('phone') && text.includes('already')) {
    return 'account.error.phoneAlreadyUsed'
  }
  if (text.includes('new password should be different')) {
    return 'account.error.passwordUnchanged'
  }

  return message
}
