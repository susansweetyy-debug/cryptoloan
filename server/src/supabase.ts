import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from './env.js'

/**
 * Client Supabase côté serveur.
 * On utilise la service role key : l'API est le seul point d'entrée privilégié
 * vers la base, et chaque requête vérifie le JWT de l'utilisateur avant d'agir.
 */
export const supabase: SupabaseClient = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
)
