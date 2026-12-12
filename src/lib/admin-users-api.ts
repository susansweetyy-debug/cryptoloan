import { apiFetch } from './api'
import type { PlatformSettings } from './platform-settings'

export type AdminPlatformStatus = {
  environment: string
  api: 'ok'
  payoutStorage: 'ok' | 'unavailable'
  allowedOriginCount: number
  checkedAt: string
}

export type AdminUser = {
  id: string
  email: string
  phone: string
  firstName: string
  lastName: string
  createdAt: string
  lastSignInAt: string | null
}

export async function fetchAdminUsers(adminKey: string): Promise<{ users: AdminUser[] }> {
  return apiFetch('/api/admin/users', {
    headers: { 'x-admin-key': adminKey },
  })
}

export async function fetchAdminPlatformStatus(adminKey: string): Promise<AdminPlatformStatus> {
  return apiFetch('/api/admin/platform', { headers: { 'x-admin-key': adminKey } })
}

export async function fetchAdminSettings(adminKey: string): Promise<PlatformSettings> {
  const result = await apiFetch<{ settings: PlatformSettings }>('/api/admin/settings', { headers: { 'x-admin-key': adminKey } })
  return result.settings
}

export async function saveAdminSettings(adminKey: string, settings: PlatformSettings): Promise<PlatformSettings> {
  const result = await apiFetch<{ settings: PlatformSettings }>('/api/admin/settings', { method: 'PUT', headers: { 'x-admin-key': adminKey }, body: settings })
  return result.settings
}

export async function rotateAdminAccessKey(adminKey: string, newKey: string): Promise<void> {
  await apiFetch('/api/admin/security/key', { method: 'POST', headers: { 'x-admin-key': adminKey }, body: { newKey } })
}
