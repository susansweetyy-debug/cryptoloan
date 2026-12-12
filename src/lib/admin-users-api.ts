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

export type AdminWalletRequest = {
  id: string; account_id: string; kind: 'deposit' | 'withdrawal'; amount: number; method_id: string
  reference: string; destination: string | null; status: 'pending' | 'approved' | 'rejected'
  admin_note: string | null; created_at: string; resolved_at: string | null
}
export type AdminWalletTransaction = { id: string; account_id: string; kind: string; amount: number; dueApplied: number; balanceAfter: number; request_id: string | null; application_id: string | null; reference: string | null; created_at: string }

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

export async function fetchAdminWalletRequests(adminKey: string): Promise<{ requests: AdminWalletRequest[] }> {
  return apiFetch('/api/admin/wallet/requests', { headers: { 'x-admin-key': adminKey } })
}

export async function fetchAdminWalletTransactions(adminKey: string): Promise<{ transactions: AdminWalletTransaction[] }> {
  return apiFetch('/api/admin/wallet/transactions', { headers: { 'x-admin-key': adminKey } })
}

export async function decideAdminWalletRequest(adminKey: string, requestId: string, decision: 'approved' | 'rejected', note = ''): Promise<void> {
  await apiFetch(`/api/admin/wallet/requests/${requestId}/decision`, { method: 'POST', headers: { 'x-admin-key': adminKey }, body: { decision, note } })
}
