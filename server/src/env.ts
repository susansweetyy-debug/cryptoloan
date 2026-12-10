import { z } from 'zod'

/**
 * Variables d'environnement du service API (Render).
 * Elles sont injectées depuis les Secrets du dashboard Render.
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8080),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  SUPABASE_ANON_KEY: z.string().min(20).optional(),
  /**
   * Origines autorisées, séparées par des virgules.
   * Exemple : https://cryptoloan.it.com,https://cryptoloan-git-main.vercel.app
   */
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),
  /**
   * Clé d'administration du jeu (cadeaux de super combo, réglages).
   * Absente => les routes d'administration sont désactivées sur l'instance.
   */
  ADMIN_KEY: z.string().min(16).optional(),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  console.error('Configuration serveur invalide :', parsed.error.flatten().fieldErrors)
  throw new Error('Variables d’environnement manquantes ou invalides')
}

export const env = parsed.data

export const allowedOrigins = env.ALLOWED_ORIGINS.split(',')
  .map((o) => o.trim())
  .filter(Boolean)
