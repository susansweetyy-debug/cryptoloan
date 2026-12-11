import { apiFetch } from './api'

export type AdminUser = {
  id: string
  email: string
  phone: string
  firstName: string
  lastName: string
  createdAt: string
  emailConfirmedAt: string | null
  lastSignInAt: string | null
}

export async function fetchAdminUsers(adminKey: string): Promise<{ users: AdminUser[] }> {
  return apiFetch('/api/admin/users', {
    headers: { 'x-admin-key': adminKey },
  })
}
