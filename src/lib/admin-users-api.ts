import { apiFetch } from './api'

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
