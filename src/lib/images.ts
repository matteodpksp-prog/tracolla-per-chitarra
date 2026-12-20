import { IMAGES_BUCKET, SUPABASE_URL, supabase } from './supabase'
import type { ImageRow } from './types'

/**
 * Converte un percorso salvato nel database in un URL utilizzabile.
 *  - "photos/..."  → foto incluse nel sito (cartella public/photos)
 *  - "http(s)://..." → URL assoluto
 *  - altrimenti    → file nel bucket pubblico "images" di Supabase Storage
 */
export function imageUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  if (path.startsWith('photos/')) return `${import.meta.env.BASE_URL}${path}`
  return `${SUPABASE_URL}/storage/v1/object/public/${IMAGES_BUCKET}/${path}`
}

/** true se il file sta nello Storage (e quindi va cancellato anche da lì). */
export const isStoragePath = (path: string) => !!path && !path.startsWith('photos/') && !/^https?:\/\//.test(path)

/** Immagini ordinate, con la principale per prima. */
export function sortImages<T extends ImageRow>(images: T[] | undefined): T[] {
  return [...(images ?? [])].sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order)
}

export const mainImage = (images: ImageRow[] | undefined) => sortImages(images)[0]

const MAX_SIDE = 2000

/**
 * Ridimensiona la foto nel browser prima del caricamento (lato lungo max 2000px),
 * così il sito resta veloce anche con foto da fotocamera da 5–10 MB.
 * Non applica filtri: proporzioni e colori restano quelli originali.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error(`Formato non supportato (${file.type || 'sconosciuto'}). Usa JPG, PNG o WebP.`)
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 1_500_000) {
    bitmap.close()
    return file
  }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Impossibile elaborare la foto in questo browser.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Conversione non riuscita.'))), type, 0.86),
  )
}

/** Carica una foto nello Storage e restituisce il percorso da salvare nel DB. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await prepareImage(file)
  const ext = blob.type === 'image/png' ? 'png' : 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(IMAGES_BUCKET).upload(path, blob, {
    contentType: blob.type,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw new Error(`Caricamento non riuscito: ${error.message}`)
  return path
}

/** Cancella dallo Storage i file indicati (ignora le foto incluse nel sito). */
export async function deleteStorageFiles(paths: string[]): Promise<void> {
  const toDelete = paths.filter(isStoragePath)
  if (!toDelete.length) return
  const { error } = await supabase.storage.from(IMAGES_BUCKET).remove(toDelete)
  if (error) throw new Error(`Cancellazione file non riuscita: ${error.message}`)
}
