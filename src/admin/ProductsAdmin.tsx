import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { deleteStorageFiles, imageUrl, mainImage } from '../lib/images'
import { slugify } from '../lib/slug'
import type { Color, Product } from '../lib/types'
import { ImageManager } from './ImageManager'
import { Field, ListEditor, SaveBar, Spinner, Toggle, cleanList, useToast } from './ui'

const PRODUCT_SELECT = '*, product_images(*), product_colors(color_id)'
const COLOR_SELECT = '*, color_images(*), product_colors(product_id)'

const errText = (e: { message: string; code?: string }) =>
  e.code === '23505' ? 'Esiste già un elemento con questo indirizzo (slug): cambialo.' : e.message

// ===========================================================================
// Elenco modelli
// ===========================================================================
export function ProductsList() {
  const toast = useToast()
  const [items, setItems] = useState<Product[] | null>(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).order('sort_order').order('created_at')
    if (error) toast('error', error.message)
    setItems((data ?? []) as Product[])
  }, [toast])
  useEffect(() => {
    load()
  }, [load])

  const toggle = async (p: Product) => {
    const { error } = await supabase.from('products').update({ is_visible: !p.is_visible }).eq('id', p.id)
    if (error) toast('error', error.message)
    else toast('ok', p.is_visible ? `«${p.name}» nascosto dal sito` : `«${p.name}» pubblicato`)
    load()
  }

  const move = async (i: number, d: -1 | 1) => {
    const next = [...items!]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    setItems(next)
    for (const [idx, p] of next.entries()) {
      if (p.sort_order !== idx) {
        const { error } = await supabase.from('products').update({ sort_order: idx }).eq('id', p.id)
        if (error) toast('error', error.message)
      }
    }
    load()
  }

  const remove = async (p: Product) => {
    if (!confirm(`Eliminare definitivamente il modello «${p.name}» e tutte le sue foto?`)) return
    const paths = p.product_images.map((i) => i.storage_path)
    const { error } = await supabase.from('products').delete().eq('id', p.id)
    if (error) return toast('error', error.message)
    await deleteStorageFiles(paths).catch((e) => toast('error', e.message))
    toast('ok', 'Modello eliminato')
    load()
  }

  if (!items) return <Spinner />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium text-ink">Modelli</h1>
          <p className="text-sm text-muted">L’ordine qui è lo stesso del sito.</p>
        </div>
        <Link to="/admin/modelli/nuovo" className="btn btn-primary"><Plus className="h-4 w-4" /> Nuovo modello</Link>
      </div>
      {items.length === 0 ? (
        <p className="card text-center text-bark">Nessun modello. Aggiungi il primo!</p>
      ) : (
        <ul className="space-y-3">
          {items.map((p, i) => (
            <AdminRow key={p.id} name={p.name} subtitle={p.short_description} image={mainImage(p.product_images)?.storage_path}
              visible={p.is_visible} editTo={`/admin/modelli/${p.id}`}
              onUp={i > 0 ? () => move(i, -1) : undefined} onDown={i < items.length - 1 ? () => move(i, 1) : undefined}
              onToggle={() => toggle(p)} onDelete={() => remove(p)} />
          ))}
        </ul>
      )}
    </div>
  )
}

/** Riga di elenco riutilizzata per modelli e fantasie. */
export function AdminRow(props: {
  name: string; subtitle?: string; image?: string; visible: boolean; editTo: string
  onUp?: () => void; onDown?: () => void; onToggle: () => void; onDelete: () => void
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-line/70 bg-paper p-3">
      <Link to={props.editTo} className="shrink-0">
        {props.image ? (
          <img src={imageUrl(props.image)} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="h-16 w-16 rounded-lg bg-sand" />
        )}
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={props.editTo} className="font-display text-lg text-ink hover:underline">{props.name}</Link>
        <p className="truncate text-sm text-muted">{props.subtitle}</p>
        {!props.visible && <span className="mt-0.5 inline-block rounded-full bg-terracotta/15 px-2 text-xs font-semibold text-terracotta">Nascosto</span>}
      </div>
      <div className="flex flex-wrap items-center justify-end">
        <button type="button" className="icon-btn" disabled={!props.onUp} onClick={props.onUp} aria-label="Sposta su"><ArrowUp className="h-4 w-4" /></button>
        <button type="button" className="icon-btn" disabled={!props.onDown} onClick={props.onDown} aria-label="Sposta giù"><ArrowDown className="h-4 w-4" /></button>
        <button type="button" className="icon-btn" onClick={props.onToggle} aria-label={props.visible ? 'Nascondi dal sito' : 'Mostra sul sito'} title={props.visible ? 'Nascondi dal sito' : 'Mostra sul sito'}>
          {props.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
        <Link to={props.editTo} className="icon-btn" aria-label="Modifica"><Pencil className="h-4 w-4" /></Link>
        <button type="button" className="icon-btn hover:!text-terracotta" onClick={props.onDelete} aria-label="Elimina"><Trash2 className="h-4 w-4" /></button>
      </div>
    </li>
  )
}

/** Selezione multipla con miniatura (fantasie di un modello / modelli di una fantasia). */
export function LinkPicker({ legend, options, selected, onChange, empty }: {
  legend: string; empty: string
  options: { id: string; name: string; image?: string; swatch?: string | null }[]
  selected: string[]; onChange: (ids: string[]) => void
}) {
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      {options.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {options.map((o) => {
            const on = selected.includes(o.id)
            return (
              <label key={o.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm ${on ? 'border-ink bg-white' : 'border-line'}`}>
                <input type="checkbox" className="h-4 w-4 accent-ink" checked={on}
                  onChange={() => onChange(on ? selected.filter((x) => x !== o.id) : [...selected, o.id])} />
                {o.image ? <img src={imageUrl(o.image)} alt="" className="h-8 w-8 rounded object-cover" /> : <span className="h-8 w-8 rounded" style={{ background: o.swatch ?? '#e8dcc8' }} />}
                <span className="truncate">{o.name}</span>
              </label>
            )
          })}
        </div>
      )}
    </fieldset>
  )
}

// ===========================================================================
// Modifica / nuovo modello
// ===========================================================================
interface ProductForm {
  name: string; slug: string; short_description: string; description: string
  features: string[]; embroidery_notes: string; variants: string[]; is_visible: boolean
}
const EMPTY: ProductForm = { name: '', slug: '', short_description: '', description: '', features: [], embroidery_notes: '', variants: [], is_visible: true }

export function ProductEditor() {
  const { id } = useParams()
  const isNew = id === 'nuovo'
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState<ProductForm | null>(isNew ? EMPTY : null)
  const [initial, setInitial] = useState<string>(JSON.stringify({ f: EMPTY, c: [] }))
  const [colors, setColors] = useState<Color[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!isNew)

  useEffect(() => {
    supabase.from('colors').select(COLOR_SELECT).order('sort_order').then(({ data }) => setColors((data ?? []) as Color[]))
    if (isNew) return
    supabase.from('products').select(PRODUCT_SELECT).eq('id', id!).maybeSingle().then(({ data, error }) => {
      if (error || !data) {
        toast('error', error?.message ?? 'Modello non trovato')
        return navigate('/admin')
      }
      const p = data as Product
      const f: ProductForm = {
        name: p.name, slug: p.slug, short_description: p.short_description, description: p.description,
        features: p.features, embroidery_notes: p.embroidery_notes, variants: p.variants, is_visible: p.is_visible,
      }
      const c = p.product_colors.map((x) => x.color_id)
      setForm(f)
      setSelected(c)
      setInitial(JSON.stringify({ f, c }))
    })
  }, [id, isNew, navigate, toast])

  const dirty = useMemo(() => !!form && JSON.stringify({ f: form, c: selected }) !== initial, [form, selected, initial])
  if (!form) return <Spinner />
  const set = <K extends keyof ProductForm>(k: K, v: ProductForm[K]) => setForm({ ...form, [k]: v })

  const save = async () => {
    if (!form.name.trim()) return toast('error', 'Inserisci il nome del modello.')
    const slug = slugify(form.slug || form.name)
    if (!slug) return toast('error', 'Indirizzo (slug) non valido.')
    setSaving(true)
    const row = {
      ...form, slug, name: form.name.trim(),
      features: cleanList(form.features), variants: cleanList(form.variants),
    }
    let productId = id!
    if (isNew) {
      const { data: last } = await supabase.from('products').select('sort_order').order('sort_order', { ascending: false }).limit(1)
      const res = await supabase.from('products').insert({ ...row, sort_order: (last?.[0]?.sort_order ?? -1) + 1 }).select('id').single()
      if (res.error) {
        setSaving(false)
        return toast('error', errText(res.error))
      }
      productId = res.data.id
    } else {
      const res = await supabase.from('products').update(row).eq('id', productId)
      if (res.error) {
        setSaving(false)
        return toast('error', errText(res.error))
      }
    }
    // sincronizza le fantasie associate
    const del = await supabase.from('product_colors').delete().eq('product_id', productId)
    const ins = selected.length
      ? await supabase.from('product_colors').insert(selected.map((color_id) => ({ product_id: productId, color_id })))
      : { error: null }
    setSaving(false)
    if (del.error || ins.error) return toast('error', (del.error ?? ins.error)!.message)
    const saved = { ...form, ...row }
    setForm(saved)
    setInitial(JSON.stringify({ f: saved, c: selected }))
    toast('ok', isNew ? 'Modello creato: ora puoi aggiungere le foto' : 'Modello salvato')
    if (isNew) navigate(`/admin/modelli/${productId}`, { replace: true })
  }

  return (
    <div>
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-bark hover:text-ink"><ArrowLeft className="h-4 w-4" /> Modelli</Link>
      <h1 className="mt-3 mb-6 text-3xl font-medium text-ink">{isNew ? 'Nuovo modello' : form.name || 'Modello'}</h1>

      <div className="space-y-6">
        <section className="card space-y-5">
          <Field label="Nome del modello" required value={form.name} onChange={(v) => setForm({ ...form, name: v, slug: slugTouched ? form.slug : slugify(v) })} />
          <Field label="Indirizzo della pagina" value={form.slug} hint={`Il modello sarà visibile su …/modelli/${slugify(form.slug || form.name) || 'nome-modello'}`}
            onChange={(v) => { setSlugTouched(true); set('slug', v) }} />
          <Field label="Breve descrizione" value={form.short_description} onChange={(v) => set('short_description', v)} hint="Una frase, mostrata nella galleria dei modelli." />
          <Field label="Descrizione completa" multiline rows={6} value={form.description} onChange={(v) => set('description', v)} hint="Lascia una riga vuota per andare a capo con un nuovo paragrafo." />
          <Field label="Particolarità del ricamo" multiline rows={3} value={form.embroidery_notes} onChange={(v) => set('embroidery_notes', v)} hint="Facoltativo." />
          <ListEditor label="Caratteristiche" items={form.features} onChange={(v) => set('features', v)} placeholder="Es. Fibbia per regolare la lunghezza" />
          <ListEditor label="Varianti" items={form.variants} onChange={(v) => set('variants', v)} placeholder="Es. Gancetto nero" hint="Facoltativo." />
          <Toggle checked={form.is_visible} onChange={(v) => set('is_visible', v)} label="Visibile sul sito" description="Se spento, il modello resta salvato ma i visitatori non lo vedono." />
        </section>

        <section className="card">
          <LinkPicker legend="Colori e fantasie disponibili" selected={selected} onChange={setSelected}
            empty="Non ci sono ancora fantasie: aggiungile nella sezione «Colori»."
            options={colors.map((c) => ({ id: c.id, name: c.name, image: mainImage(c.color_images)?.storage_path, swatch: c.swatch }))} />
        </section>

        <section className="card">
          <h2 className="field-label !text-base">Fotografie</h2>
          {isNew ? (
            <p className="text-sm text-muted">Salva il modello per poter aggiungere le fotografie.</p>
          ) : (
            <ImageManager table="product_images" fk="product_id" ownerId={id!} folder={`products/${id}`} />
          )}
        </section>
      </div>

      <SaveBar saving={saving} dirty={dirty} onSave={save} label={isNew ? 'Crea modello' : 'Salva modifiche'} />
    </div>
  )
}
