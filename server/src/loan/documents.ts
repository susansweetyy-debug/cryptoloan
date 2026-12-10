/**
 * Stockage des pièces jointes des demandes de prêt.
 *
 * Les fichiers sont écrits sur le disque du service (`server/uploads`), avec
 * une clé de stockage interne qui ne doit jamais être exposée au client.
 *
 * En production multi-instance, ce module est le point de bascule vers le
 * stockage objet Supabase : seule `writeDocument` / `readDocument` sont à
 * remplacer, le reste du module de prêt ignore où sont les fichiers.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))

/** `server/uploads` — le dossier est à la racine du service API. */
export const UPLOAD_DIR = path.resolve(HERE, '../../uploads')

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
  const directory = path.join(UPLOAD_DIR, params.applicationId, params.documentId)
  const storageKey = path.join(params.applicationId, params.documentId, name)

  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, name), params.buffer)

  return {
    storageKey,
    name,
    size: params.buffer.length,
    mimeType: params.mimeType,
  }
}

/** Lit un document stocké. La clé est résolue sous `UPLOAD_DIR` uniquement. */
export async function readDocument(storageKey: string): Promise<{
  buffer: Buffer
  mimeType: string
  name: string
}> {
  const resolved = path.resolve(UPLOAD_DIR, storageKey)
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    throw new DocumentError('DOCUMENT_FORBIDDEN', 'Document inaccessible.', 403)
  }
  try {
    const buffer = await readFile(resolved)
    return {
      buffer,
      mimeType: mimeTypeFromName(resolved),
      name: path.basename(resolved),
    }
  } catch {
    throw new DocumentError('DOCUMENT_MISSING', 'Document introuvable.', 404)
  }
}

function mimeTypeFromName(filePath: string): string {
  const extension = path.extname(filePath).toLowerCase()
  if (extension === '.pdf') return 'application/pdf'
  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg'
  if (extension === '.png') return 'image/png'
  if (extension === '.webp') return 'image/webp'
  return 'application/octet-stream'
}
