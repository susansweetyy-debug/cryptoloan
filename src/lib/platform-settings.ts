export type ContactMethod = { id: string; type: 'email' | 'whatsapp' | 'telegram' | 'signal'; label: string; value: string; active: boolean }
export type PaymentMethod = { id: string; type: 'crypto' | 'mobile' | 'bank'; name: string; details: string; active: boolean }
export type PlatformSettings = {
  details: { name: string; tagline: string; heroTitle: string; heroDescription: string }
  contacts: ContactMethod[]
  depositMethods: PaymentMethod[]
  payoutMethods: PaymentMethod[]
}

export const emptyPlatformSettings: PlatformSettings = {
  details: { name: '', tagline: '', heroTitle: '', heroDescription: '' }, contacts: [], depositMethods: [], payoutMethods: [],
}

export async function fetchPublicPlatformSettings(): Promise<Pick<PlatformSettings, 'contacts' | 'depositMethods' | 'payoutMethods' | 'details'>> {
  const response = await fetch('/api/public/settings')
  if (!response.ok) throw new Error('Platform settings unavailable')
  return response.json()
}
