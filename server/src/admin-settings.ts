import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { supabase } from './supabase.js'
import { env } from './env.js'

export type ContactMethod = { id: string; type: 'email' | 'whatsapp' | 'telegram' | 'signal'; label: string; value: string; active: boolean }
export type PaymentMethod = { id: string; type: 'crypto' | 'mobile' | 'bank'; name: string; details: string; active: boolean }
export type PlatformSettings = {
  details: { name: string; tagline: string; heroTitle: string; heroDescription: string }
  contacts: ContactMethod[]
  depositMethods: PaymentMethod[]
  payoutMethods: PaymentMethod[]
}

export const defaultSettings: PlatformSettings = {
  details: { name: 'Cryptoloan', tagline: 'Your crypto as collateral. Your loan, crystal clear.', heroTitle: 'Borrow up to $8,000', heroDescription: 'Flexible repayments, fast approvals, and clarity at every step.' },
  contacts: [{ id: 'support-email', type: 'email', label: 'Support', value: 'support@cryptoloan.it.com', active: true }],
  depositMethods: [],
  payoutMethods: [{ id: 'crypto-wallet', type: 'crypto', name: 'Crypto wallet', details: 'USDC', active: true }],
}

const missingTable = (error: { code?: string } | null) => Boolean(error && ['42P01', 'PGRST205'].includes(error.code ?? ''))

export async function loadPlatformSettings(): Promise<PlatformSettings> {
  const { data, error } = await supabase.from('platform_settings').select('settings').eq('id', 'default').maybeSingle()
  if (error && !missingTable(error)) throw new Error('Impossible de charger la configuration de la plateforme.')
  if (missingTable(error)) return defaultSettings
  return { ...defaultSettings, ...(data?.settings ?? {}), details: { ...defaultSettings.details, ...(data?.settings?.details ?? {}) } }
}

export async function savePlatformSettings(settings: PlatformSettings): Promise<PlatformSettings> {
  const clean: PlatformSettings = {
    details: {
      name: String(settings.details?.name ?? '').trim().slice(0, 80),
      tagline: String(settings.details?.tagline ?? '').trim().slice(0, 180),
      heroTitle: String(settings.details?.heroTitle ?? '').trim().slice(0, 180),
      heroDescription: String(settings.details?.heroDescription ?? '').trim().slice(0, 400),
    },
    contacts: Array.isArray(settings.contacts) ? settings.contacts.slice(0, 30).map((x) => ({ ...x, label: String(x.label).slice(0, 80), value: String(x.value).slice(0, 200), active: Boolean(x.active) })) : [],
    depositMethods: Array.isArray(settings.depositMethods) ? settings.depositMethods.slice(0, 30).map((x) => ({ ...x, name: String(x.name).slice(0, 80), details: String(x.details).slice(0, 500), active: Boolean(x.active) })) : [],
    payoutMethods: Array.isArray(settings.payoutMethods) ? settings.payoutMethods.slice(0, 30).map((x) => ({ ...x, name: String(x.name).slice(0, 80), details: String(x.details).slice(0, 500), active: Boolean(x.active) })) : [],
  }
  const { error } = await supabase.from('platform_settings').upsert({ id: 'default', settings: clean, updated_at: new Date().toISOString() })
  if (error) throw new Error('Impossible d’enregistrer la configuration de la plateforme.')
  return clean
}

function derive(key: string, salt: string) { return scryptSync(key, salt, 64).toString('hex') }
export async function isValidAdminKey(key: string): Promise<boolean> {
  const { data, error } = await supabase.from('admin_security').select('salt,key_hash').eq('id', 'default').maybeSingle()
  if (error && !missingTable(error)) return false
  if (!error && data) {
    const candidate = Buffer.from(derive(key, data.salt), 'hex')
    const expected = Buffer.from(data.key_hash, 'hex')
    return candidate.length === expected.length && timingSafeEqual(candidate, expected)
  }
  return Boolean((!error || missingTable(error)) && env.ADMIN_KEY && key === env.ADMIN_KEY)
}

export async function rotateAdminKey(key: string): Promise<void> {
  const salt = randomBytes(24).toString('hex')
  const { error } = await supabase.from('admin_security').upsert({ id: 'default', salt, key_hash: derive(key, salt), updated_at: new Date().toISOString() })
  if (error) throw new Error('Impossible d’enregistrer la nouvelle clé administrateur.')
}

export async function requireAdmin(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) {
  const supplied = req.header('x-admin-key') ?? ''
  try {
    if (!supplied || !(await isValidAdminKey(supplied))) {
      res.status(401).json({ error: 'Clé d’administration invalide.' })
      return
    }
    next()
  } catch {
    res.status(503).json({ error: 'Service de sécurité admin indisponible.' })
  }
}
