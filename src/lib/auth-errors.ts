/**
 * Messages d'erreur de Supabase, traduits en français.
 *
 * L'API d'authentification répond en anglais : on la laisse parler, mais on
 * montre au client une explication claire.
 */
export function translateAuthError(message: string): string {
  const text = message.toLowerCase()

  if (text.includes('invalid login credentials')) {
    return 'E-mail ou mot de passe incorrect.'
  }
  if (text.includes('email not confirmed')) {
    return 'Ton adresse e-mail n’est pas encore confirmée. Vérifie ta boîte de réception.'
  }
  if (text.includes('user already registered') || text.includes('already registered')) {
    return 'Un compte existe déjà avec cette adresse e-mail. Connecte-toi.'
  }
  if (text.includes('password should be at least')) {
    return 'Le mot de passe doit contenir au moins 8 caractères.'
  }
  if (text.includes('unable to validate email') || text.includes('email address')) {
    return 'Adresse e-mail invalide.'
  }
  if (text.includes('rate limit') || text.includes('too many') || text.includes('security purposes')) {
    return 'Trop de tentatives. Réessaie dans quelques minutes.'
  }
  if (text.includes('fetch failed') || text.includes('network') || text.includes('failed to fetch')) {
    return 'Impossible de joindre le service d’authentification. Vérifie ta connexion internet.'
  }
  if (text.includes('phone') && text.includes('already')) {
    return 'Ce numéro de téléphone est déjà associé à un autre compte.'
  }
  if (text.includes('new password should be different')) {
    return 'Le nouveau mot de passe doit être différent de l’ancien.'
  }

  return message
}
