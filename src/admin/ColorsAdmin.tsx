import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { deleteStorageFiles, imageUrl, mainImage } from '../lib/images'
import { slugify } from '../lib/slug'
import { AVAILABILITY_LABEL, type Availability, type Color } from '../lib/types'
import { ImageManager } from './ImageManager'
import { Field, SaveBar, Spinner, Toggle, useToast } from './ui'

const COLOR_SELECT = '*, color_images(*)'

const errText = (e: { message: string; code?: string }) =>
  e.code === '23505' ? 'Esiste già una fantasia con questo indirizzo (slug): cambialo.' : e.message

function AdminRow(props: {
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

// ===========================================================================
// Elenco fantasie
// ===========================================================================
export function ColorsList() {
  const toast = useToast()
  const [items, setItems] = useState<Color[] | null>(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('colors').select(COLOR_SELECT).order('sort_order').order('created_at')
    if (error) toast('error', error.message)
    setItems((data ?? []) as Color[])
  }, [toast])
  useEffect(() => {
    load()
  }, [load])

  const toggle = async (c: Color) => {
    const { error } = await supabase.from('colors').update({ is_visible: !c.is_visible }).eq('id', c.id)
    if (error) toast('error', error.message)
    else toast('ok', c.is_visible ? `«${c.name}» nascosta dal sito` : `«${c.name}» pubblicata`)
    load()
  }

  const move = async (i: number, d: -1 | 1) => {
    const next = [...items!]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    setItems(next)
    for (const [idx, c] of next.entries()) {
      if (c.sort_order !== idx) {
        const { error } = await supabase.from('colors').update({ sort_order: idx }).eq('id', c.id)
        if (error) toast('error', error.message)
      }
    }
    load()
  }

  const remove = async (c: Color) => {
    if (!confirm(`Eliminare definitivamente la fantasia «${c.name}» e tutte le sue foto?`)) return
    const paths = c.color_images.map((i) => i.storage_path)
    const { error } = await supabase.from('colors').delete().eq('id', c.id)
    if (error) return toast('error', error.message)
    await deleteStorageFiles(paths).catch((e) => toast('error', e.message))
    toast('ok', 'Fantasia eliminata')
    load()
  }

  if (!items) return <Spinner />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium text-ink">Colori e fantasie</h1>
          <p className="text-sm text-muted">Sezione «Scopri i colori» del sito.</p>
        </div>
        <Link to="/admin/colori/nuovo" className="btn btn-primary"><Plus className="h-4 w-4" /> Nuova fantasia</Link>
      </div>
      {items.length === 0 ? (
        <p className="card text-center text-bark">Nessuna fantasia. Aggiungi la prima!</p>
      ) : (
        <ul className="space-y-3">
          {items.map((c, i) => (
            <AdminRow key={c.id} name={c.name} subtitle={c.availability ? AVAILABILITY_LABEL[c.availability] : c.description}
              image={mainImage(c.color_images)?.storage_path} visible={c.is_visible} editTo={`/admin/colori/${c.id}`}
              onUp={i > 0 ? () => move(i, -1) : undefined} onDown={i < items.length - 1 ? () => move(i, 1) : undefined}
              onToggle={() => toggle(c)} onDelete={() => remove(c)} />
          ))}
        </ul>
      )}
    </div>
  )
}

// ===========================================================================
// Modifica / nuova fantasia
// ===========================================================================
interface ColorForm {
  name: string; slug: string; description: string; details: string; embroidery_details: string
  availability: Availability | ''; swatch: string; is_visible: boolean
}
const EMPTY: ColorForm = { name: '', slug: '', description: '', details: '', embroidery_details: '', availability: '', swatch: '', is_visible: true }

export function ColorEditor() {
  const { id } = useParams()
  const isNew = id === 'nuovo'
  const navigate = useNavigate()
  const toast = useToast()
  const availId = useId()
  const swatchId = useId()
  const [form, setForm] = useState<ColorForm | null>(isNew ? EMPTY : null)
  const [initial, setInitial] = useState(JSON.stringify(EMPTY))
  const [saving, setSaving] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!isNew)

  useEffect(() => {
    if (isNew) return
    supabase.from('colors').select(COLOR_SELECT).eq('id', id!).maybeSingle().then(({ data, error }) => {
      if (error || !data) {
        toast('error', error?.message ?? 'Fantasia non trovata')
        return navigate('/admin/colori')
      }
      const c = data as Color
      const f: ColorForm = {
        name: c.name, slug: c.slug, description: c.description, details: c.details, embroidery_details: c.embroidery_details,
        availability: c.availability ?? '', swatch: c.swatch ?? '', is_visible: c.is_visible,
      }
      setForm(f)
      setInitial(JSON.stringify(f))
    })
  }, [id, isNew, navigate, toast])

  const dirty = useMemo(() => !!form && JSON.stringify(form) !== initial, [form, initial])
  if (!form) return <Spinner />
  const set = <K extends keyof ColorForm>(k: K, v: ColorForm[K]) => setForm({ ...form, [k]: v })

  const save = async () => {
    if (!form.name.trim()) return toast('error', 'Inserisci il nome della fantasia.')
    const slug = slugify(form.slug || form.name)
    if (!slug) return toast('error', 'Indirizzo (slug) non valido.')
    setSaving(true)
    const row = {
      name: form.name.trim(), slug, description: form.description, details: form.details,
      embroidery_details: form.embroidery_details, availability: form.availability || null,
      swatch: form.swatch || null, is_visible: form.is_visible,
    }
    let colorId = id!
    if (isNew) {
      const { data: last } = await supabase.from('colors').select('sort_order').order('sort_order', { ascending: false }).limit(1)
      const res = await supabase.from('colors').insert({ ...row, sort_order: (last?.[0]?.sort_order ?? -1) + 1 }).select('id').single()
      if (res.error) {
        setSaving(false)
        return toast('error', errText(res.error))
      }
      colorId = res.data.id
    } else {
      const res = await supabase.from('colors').update(row).eq('id', colorId)
      if (res.error) {
        setSaving(false)
        return toast('error', errText(res.error))
      }
    }
    setSaving(false)
    const saved = { ...form, slug, name: row.name }
    setForm(saved)
    setInitial(JSON.stringify(saved))
    toast('ok', isNew ? 'Fantasia creata: ora puoi aggiungere le foto' : 'Fantasia salvata')
    if (isNew) navigate(`/admin/colori/${colorId}`, { replace: true })
  }

  return (
    <div>
      <Link to="/admin/colori" className="inline-flex items-center gap-1.5 text-sm font-medium text-bark hover:text-ink"><ArrowLeft className="h-4 w-4" /> Colori e fantasie</Link>
      <h1 className="mt-3 mb-6 text-3xl font-medium text-ink">{isNew ? 'Nuova fantasia' : form.name || 'Fantasia'}</h1>

      <div className="space-y-6">
        <section className="card space-y-5">
          <Field label="Nome della fantasia" required value={form.name} onChange={(v) => setForm({ ...form, name: v, slug: slugTouched ? form.slug : slugify(v) })} />
          <Field label="Identificativo" value={form.slug} hint="Generato dal nome: di solito non serve cambiarlo."
            onChange={(v) => { setSlugTouched(true); set('slug', v) }} />
          <Field label="Descrizione" multiline value={form.description} onChange={(v) => set('description', v)} />
          <Field label="Dettagli" multiline rows={3} value={form.details} onChange={(v) => set('details', v)} hint="Facoltativo: tessuto, colori, curiosità." />
          <Field label="Dettagli del ricamo" multiline rows={3} value={form.embroidery_details} onChange={(v) => set('embroidery_details', v)} hint="Facoltativo." />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={availId} className="field-label">Disponibilità</label>
              <select id={availId} className="input" value={form.availability} onChange={(e) => set('availability', e.target.value as Availability | '')}>
                <option value="">Non mostrare</option>
                {(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((k) => (
                  <option key={k} value={k}>{AVAILABILITY_LABEL[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={swatchId} className="field-label">Colore di riferimento</label>
              <div className="flex items-center gap-2">
                <input id={swatchId} type="color" className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" value={form.swatch || '#d6c4a6'} onChange={(e) => set('swatch', e.target.value)} />
                {form.swatch ? (
                  <button type="button" className="text-sm text-bark underline" onClick={() => set('swatch', '')}>Nessuno</button>
                ) : (
                  <span className="text-sm text-muted">Nessuno</span>
                )}
              </div>
              <p className="field-hint">Pallino colorato accanto al nome (facoltativo).</p>
            </div>
          </div>
          <Toggle checked={form.is_visible} onChange={(v) => set('is_visible', v)} label="Visibile sul sito" description="Se spenta, la fantasia resta salvata ma non compare sul sito." />
        </section>

        <section className="card">
          <h2 className="field-label !text-base">Fotografie</h2>
          {isNew ? (
            <p className="text-sm text-muted">Salva la fantasia per poter aggiungere le fotografie.</p>
          ) : (
            <ImageManager table="color_images" fk="color_id" ownerId={id!} folder={`colors/${id}`} />
          )}
        </section>
      </div>

      <SaveBar saving={saving} dirty={dirty} onSave={save} label={isNew ? 'Crea fantasia' : 'Salva modifiche'} />
    </div>
  )
}
