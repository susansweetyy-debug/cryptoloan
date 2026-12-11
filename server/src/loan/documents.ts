/**
 * Stockage privé et durable des pièces jointes dans Supabase Storage.
 */

import path from 'node:path'
import { supabase } from '../supabase.js'

export const DOCUMENT_BUCKET = 'loan-kyc'

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024

const ALLOWED_TYPES = new Map<string, string>([
  ['application/pdf', '.pdf'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
])

export class DocumentError extends Error {
  status: number
  code: string

  constructor(code: string, message: string, status = 400) {
    super(message)
    this.code = code
    this.status = status
  }
}

/** Nom de fichier nettoyé : on ne garde que l'extension autorisée. */
function safeName(original: string, mimeType: string): string {
  const extension = ALLOWED_TYPES.get(mimeType)
  if (!extension) {
    throw new DocumentError(
      'DOCUMENT_TYPE_REFUSED',
      'Formats acceptés : PDF, JPEG, PNG, WEBP.',
    )
  }
  const base = path
    .basename(original ?? '')
    .replace(/[^A-Za-z0-9._-]/g, '_')
    .slice(0, 80)
  const withoutExtension = base.replace(/\.[A-Za-z0-9]+$/, '') || 'document'
  return `${withoutExtension}${extension}`
}

/** Écrit un document et renvoie sa clé de stockage. */
export async function writeDocument(params: {
  applicationId: string
  documentId: string
  originalName: string
  mimeType: string
  buffer: Buffer
}): Promise<{ storageKey: string; name: string; size: number; mimeType: string }> {
  if (params.buffer.length === 0) {
    throw new DocumentError('DOCUMENT_EMPTY', 'Le fichier est vide.', 400)
  }
  if (params.buffer.length > MAX_DOCUMENT_BYTES) {
    throw new DocumentError(
      'DOCUMENT_TOO_LARGE',
      'Chaque pièce doit peser moins de 5 Mo.',
    )
  }

  const name = safeName(params.originalName, params.mimeType)
  const storageKey = `${params.applicationId}/${params.documentId}/${name}`
  const { error } = await supabase.storage.from(DOCUMENT_BUCKET).upload(storageKey, params.buffer, {
    contentType: params.mimeType,
    cacheControl: '0',
    upsert: true,
  })
  if (error) {
    throw new DocumentError('DOCUMENT_STORAGE_FAILED', 'Impossible de stocker le document KYC.', 503)
  }

  return {
    storageKey,
    name,
    size: params.buffer.length,
    mimeType: params.mimeType,
  }
}

/** Lit un document privé via le serveur; aucune URL publique n'est générée. */
export async function readDocument(storageKey: string): Promise<{
  buffer: Buffer
  mimeType: string
  name: string
}> {
  const normalized = path.posix.normalize(storageKey)
  if (normalized.startsWith('../') || normalized.startsWith('/') || normalized !== storageKey) {
    throw new DocumentError('DOCUMENT_FORBIDDEN', 'Document inaccessible.', 403)
  }
  const { data, error } = await supabase.storage.from(DOCUMENT_BUCKET).download(normalized)
  if (error || !data) {
    throw new DocumentError('DOCUMENT_MISSING', 'Document introuvable.', 404)
  }
  const name = path.posix.basename(normalized)
  return { buffer: Buffer.from(await data.arrayBuffer()), mimeType: mimeTypeFromName(name), name }
}

function mimeTypeFromName(filePath: string): string {
  const extension = path.extname(filePath).toLowerCase()
  if (extension === '.pdf') return 'application/pdf'
  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg'
  if (extension === '.png') return 'image/png'
  if (extension === '.webp') return 'image/webp'
  return 'application/octet-stream'
}
