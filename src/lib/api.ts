/**
 * Client HTTP de l'API Cryptoloan.
 *
 * En production, les requêtes partent sur `/api/...` : le rewrite Vercel
 * les relaie vers https://cryptoloan-api.onrender.com/api/...
 * Un seul domaine est donc exposé au navigateur (cryptoloan.it.com).
 */
const baseUrl = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string
  /** Nécessaire pour le cookie de session du jeu. */
  credentials?: RequestCredentials
  /** Envoi multipart : le Content-Type est laissé au navigateur. */
  form?: FormData
  /** En-têtes additionnels (clé d'administration, par exemple). */
  headers?: Record<string, string>
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, credentials, form, headers } = options

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    credentials,
    headers: {
      ...(form ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
    ...(form ? { body: form } : body ? { body: JSON.stringify(body) } : {}),
  })

  const payload = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : `Erreur ${response.status}`
    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}
