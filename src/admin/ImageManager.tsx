import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Replace, Star, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { deleteStorageFiles, imageUrl, uploadImage } from '../lib/images'
import type { ImageRow } from '../lib/types'
import { useToast } from './ui'

interface Props {
  table: 'product_images' | 'color_images'
  fk: 'product_id' | 'color_id'
  ownerId: string
  /** cartella nello Storage, es. "products/<id>" */
  folder: string
}

type Pending = { key: string; preview: string; name: string }

/**
 * Gestione completa delle fotografie di un modello o di una fantasia.
 * Ogni azione è salvata subito nel database e nello Storage.
 */
export function ImageManager({ table, fk, ownerId, folder }: Props) {
  const toast = useToast()
  const [images, setImages] = useState<ImageRow[] | null>(null)
  const [pending, setPending] = useState<Pending[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const replaceInput = useRef<HTMLInputElement>(null)
  const replaceTarget = useRef<ImageRow | null>(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').eq(fk, ownerId).order('sort_order').order('created_at')
    if (error) toast('error', error.message)
    setImages((data ?? []) as ImageRow[])
  }, [table, fk, ownerId, toast])

  useEffect(() => {
    load()
  }, [load])

  const run = async (key: string, fn: () => Promise<void>, ok?: string) => {
    setBusy(key)
    try {
      await fn()
      if (ok) toast('ok', ok)
    } catch (e) {
      toast('error', (e as Error).message)
    } finally {
      setBusy(null)
      await load()
    }
  }

  const check = ({ error }: { error: { message: string } | null }) => {
    if (error) throw new Error(error.message)
  }

  // --- caricamento di una o più foto --------------------------------------
  const onFiles = async (files: FileList | null) => {
    if (!files?.length || !images) return
    const list = Array.from(files)
    const items = list.map((f) => ({ key: crypto.randomUUID(), preview: URL.createObjectURL(f), name: f.name }))
    setPending((p) => [...p, ...items])
    let order = images.reduce((m, i) => Math.max(m, i.sort_order), -1) + 1
    let hasMain = images.some((i) => i.is_main)
    let uploaded = 0
    for (const [n, file] of list.entries()) {
      try {
        const path = await uploadImage(file, folder)
        const res = await supabase.from(table).insert({
          [fk]: ownerId,
          storage_path: path,
          alt: '',
          is_main: !hasMain,
          sort_order: order++,
        })
        if (res.error) {
          await deleteStorageFiles([path]).catch(() => {})
          throw new Error(res.error.message)
        }
        hasMain = true
        uploaded++
      } catch (e) {
        toast('error', `${file.name}: ${(e as Error).message}`)
      } finally {
        URL.revokeObjectURL(items[n].preview)
        setPending((p) => p.filter((x) => x.key !== items[n].key))
        await load()
      }
    }
    if (uploaded) toast('ok', uploaded === 1 ? 'Foto caricata' : `${uploaded} foto caricate`)
    if (fileInput.current) fileInput.current.value = ''
  }

  // --- azioni sulle singole foto -------------------------------------------
  const setMain = (img: ImageRow) =>
    run(img.id, async () => {
      check(await supabase.from(table).update({ is_main: false }).eq(fk, ownerId).eq('is_main', true))
      check(await supabase.from(table).update({ is_main: true }).eq('id', img.id))
    }, 'Foto principale aggiornata')

  const move = (index: number, dir: -1 | 1) =>
    run(images![index].id, async () => {
      const next = [...images!]
      ;[next[index], next[index + dir]] = [next[index + dir], next[index]]
      // riscrive l'ordine solo delle foto che cambiano posizione
      for (const [i, img] of next.entries()) {
        if (img.sort_order !== i) check(await supabase.from(table).update({ sort_order: i }).eq('id', img.id))
      }
    })

  const remove = (img: ImageRow) => {
    if (!confirm('Eliminare definitivamente questa foto?')) return
    run(img.id, async () => {
      check(await supabase.from(table).delete().eq('id', img.id))
      await deleteStorageFiles([img.storage_path])
      // se era la principale, la prima rimasta diventa principale
      if (img.is_main) {
        const first = images!.find((i) => i.id !== img.id)
        if (first) check(await supabase.from(table).update({ is_main: true }).eq('id', first.id))
      }
    }, 'Foto eliminata')
  }

  const startReplace = (img: ImageRow) => {
    replaceTarget.current = img
    replaceInput.current?.click()
  }
  const onReplace = (files: FileList | null) => {
    const img = replaceTarget.current
    const file = files?.[0]
    if (replaceInput.current) replaceInput.current.value = ''
    if (!img || !file) return
    run(img.id, async () => {
      const path = await uploadImage(file, folder)
      const res = await supabase.from(table).update({ storage_path: path }).eq('id', img.id)
      if (res.error) {
        await deleteStorageFiles([path]).catch(() => {})
        throw new Error(res.error.message)
      }
      await deleteStorageFiles([img.storage_path])
    }, 'Foto sostituita')
  }

  const saveAlt = async (img: ImageRow, alt: string) => {
    if (alt === img.alt) return
    const { error } = await supabase.from(table).update({ alt }).eq('id', img.id)
    if (error) toast('error', error.message)
    else {
      toast('ok', 'Descrizione salvata')
      load()
    }
  }

  if (!images) return <p className="text-sm text-muted">Caricamento foto…</p>

  return (
    <div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.id} className={`overflow-hidden rounded-xl border bg-white ${img.is_main ? 'border-ink ring-2 ring-ink' : 'border-line'}`}>
            <div className="relative">
              <img src={imageUrl(img.storage_path)} alt={img.alt} className="aspect-square w-full object-cover" loading="lazy" />
              {img.is_main && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-paper">
                  <Star className="h-3 w-3 fill-current" /> Principale
                </span>
              )}
              {busy === img.id && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin" /></div>
              )}
            </div>
            <div className="p-2">
              <input
                className="input !py-1.5 !text-xs"
                defaultValue={img.alt}
                placeholder="Descrizione della foto"
                aria-label="Descrizione della foto (per accessibilità)"
                onBlur={(e) => saveAlt(img, e.target.value.trim())}
              />
              <div className="mt-1 flex items-center justify-between">
                <div className="flex">
                  <button type="button" className="icon-btn" disabled={i === 0 || !!busy} onClick={() => move(i, -1)} aria-label="Sposta prima"><ArrowLeft className="h-4 w-4" /></button>
                  <button type="button" className="icon-btn" disabled={i === images.length - 1 || !!busy} onClick={() => move(i, 1)} aria-label="Sposta dopo"><ArrowRight className="h-4 w-4" /></button>
                </div>
                <div className="flex">
                  <button type="button" className="icon-btn" disabled={img.is_main || !!busy} onClick={() => setMain(img)} aria-label="Imposta come principale" title="Imposta come principale"><Star className="h-4 w-4" /></button>
                  <button type="button" className="icon-btn" disabled={!!busy} onClick={() => startReplace(img)} aria-label="Sostituisci foto" title="Sostituisci"><Replace className="h-4 w-4" /></button>
                  <button type="button" className="icon-btn hover:!text-terracotta" disabled={!!busy} onClick={() => remove(img)} aria-label="Elimina foto" title="Elimina"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </li>
        ))}
        {pending.map((p) => (
          <li key={p.key} className="relative overflow-hidden rounded-xl border border-dashed border-line">
            <img src={p.preview} alt="" className="aspect-square w-full object-cover opacity-50" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs font-medium text-ink">
              <Loader2 className="h-6 w-6 animate-spin" /> Caricamento…
            </div>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => fileInput.current?.click()}
            className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line text-sm font-semibold text-bark hover:border-bark hover:bg-sand/40">
            <ImagePlus className="h-7 w-7" /> Aggiungi foto
            <span className="text-xs font-normal text-muted">anche più di una</span>
          </button>
        </li>
      </ul>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      <input ref={replaceInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onReplace(e.target.files)} />
      <p className="field-hint mt-3">
        La foto con la stella è la principale (copertina). Le foto vengono ridimensionate automaticamente senza modificarne colori o proporzioni.
      </p>
    </div>
  )
}
