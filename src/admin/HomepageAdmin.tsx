import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ImagePlus, Loader2, Plus, Replace, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { buildHomepage, SECTION_LABELS, SECTION_ORDER } from '../lib/defaults'
import { deleteStorageFiles, imageUrl, uploadImage } from '../lib/images'
import type { Homepage, SectionContent, SectionKey } from '../lib/types'
import { Field, Spinner, Toggle, useToast } from './ui'

// ---------------------------------------------------------------------------
// Campi immagine (le foto vengono caricate subito nello Storage, il riferimento
// viene salvato nel database quando si preme «Salva sezione»)
// ---------------------------------------------------------------------------
function useUploader() {
  const toast = useToast()
  const [uploading, setUploading] = useState(false)
  const upload = async (files: File[]): Promise<string[]> => {
    setUploading(true)
    const out: string[] = []
    for (const f of files) {
      try {
        out.push(await uploadImage(f, 'homepage'))
      } catch (e) {
        toast('error', `${f.name}: ${(e as Error).message}`)
      }
    }
    setUploading(false)
    return out
  }
  return { uploading, upload }
}

function SingleImage({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const { uploading, upload } = useUploader()
  const pick = async (files: FileList | null) => {
    const [path] = await upload(Array.from(files ?? []).slice(0, 1))
    if (path) onChange(path)
    if (input.current) input.current.value = ''
  }
  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="flex items-start gap-4">
        <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
          {value && <img src={imageUrl(value)} alt="" className="h-full w-full object-cover" />}
          {!value && <span className="flex h-full items-center justify-center p-2 text-center text-xs text-muted">Nessuna foto</span>}
          {uploading && <div className="absolute inset-0 flex items-center justify-center bg-white/70"><Loader2 className="h-5 w-5 animate-spin" /></div>}
        </div>
        <div className="flex flex-col items-start gap-2">
          <button type="button" className="btn btn-outline !px-4 !py-2" disabled={uploading} onClick={() => input.current?.click()}>
            {value ? <><Replace className="h-4 w-4" /> Sostituisci</> : <><ImagePlus className="h-4 w-4" /> Carica foto</>}
          </button>
          {value && (
            <button type="button" className="inline-flex items-center gap-1 text-sm text-bark hover:text-terracotta" onClick={() => onChange('')}>
              <X className="h-4 w-4" /> Rimuovi
            </button>
          )}
          {hint && <p className="field-hint">{hint}</p>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files)} />
    </div>
  )
}

function MultiImage({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const { uploading, upload } = useUploader()
  const pick = async (files: FileList | null) => {
    const paths = await upload(Array.from(files ?? []))
    if (paths.length) onChange([...value, ...paths])
    if (input.current) input.current.value = ''
  }
  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div>
      <p className="field-label">{label}</p>
      {hint && <p className="field-hint -mt-1 mb-2">{hint}</p>}
      <ul className="flex flex-wrap gap-3">
        {value.map((p, i) => (
          <li key={p + i} className="w-28 overflow-hidden rounded-lg border border-line bg-white">
            <img src={imageUrl(p)} alt="" className="aspect-square w-full object-cover" />
            <div className="flex justify-between px-1">
              <button type="button" className="icon-btn !h-8 !w-8" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Sposta prima"><ArrowLeft className="h-4 w-4" /></button>
              <button type="button" className="icon-btn !h-8 !w-8 hover:!text-terracotta" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Rimuovi foto"><Trash2 className="h-4 w-4" /></button>
              <button type="button" className="icon-btn !h-8 !w-8" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Sposta dopo"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
        <li>
          <button type="button" disabled={uploading} onClick={() => input.current?.click()}
            className="flex h-[9.5rem] w-28 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-line text-xs font-semibold text-bark hover:border-bark">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
            {uploading ? 'Caricamento…' : 'Aggiungi'}
          </button>
        </li>
      </ul>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => pick(e.target.files)} />
    </div>
  )
}

/** Tutte le foto referenziate da una sezione (per cancellare quelle rimosse). */
function sectionImages(c: SectionContent[SectionKey]): string[] {
  const any = c as Partial<{ image: string; images: string[]; steps: { image: string }[] }>
  return [any.image ?? '', ...(any.images ?? []), ...(any.steps ?? []).map((s) => s.image)].filter(Boolean) as string[]
}

// ---------------------------------------------------------------------------
// Editor dei campi di ciascuna sezione
// ---------------------------------------------------------------------------
function SectionFields<K extends SectionKey>({ k, c, set }: { k: K; c: SectionContent[K]; set: (c: SectionContent[K]) => void }) {
  // lettura/scrittura dei campi di testo della sezione
  const fields = c as unknown as Record<string, unknown>
  const val = (field: string) => String(fields[field] ?? '')
  const txt = (field: string) => (v: string) => set({ ...c, [field]: v })
  const para = 'Lascia una riga vuota per iniziare un nuovo paragrafo.'

  switch (k) {
    case 'hero':
      return (
        <>
          <Field label="Titolo principale" value={val('title')} onChange={txt('title')} />
          <Field label="Sottotitolo" value={val('subtitle')} onChange={txt('subtitle')} />
          <Field label="Breve descrizione" multiline rows={3} value={val('description')} onChange={txt('description')} />
          <Field label="Riga sopra il titolo" value={val('eyebrow')} onChange={txt('eyebrow')} />
          <Field label="Testo del pulsante" value={val('cta_label')} onChange={txt('cta_label')} />
          <SingleImage label="Immagine di copertina" value={val('image')} onChange={txt('image')} hint="Meglio una foto verticale della tracolla montata sulla chitarra." />
        </>
      )
    case 'announcement':
      return (
        <>
          <Field label="Testo della comunicazione" value={val('text')} onChange={txt('text')} placeholder="Es. Nuove fantasie disponibili da dicembre!" hint="Compare in una fascia in cima al sito, se la sezione è visibile." />
          <Field label="Testo del link (facoltativo)" value={val('link_label')} onChange={txt('link_label')} />
          <Field label="Indirizzo del link (facoltativo)" value={val('link_url')} onChange={txt('link_url')} placeholder="Es. #colori oppure https://…" />
        </>
      )
    case 'idea':
      return (
        <>
          <Field label="Titolo" value={val('title')} onChange={txt('title')} />
          <Field label="Testo" multiline rows={8} value={val('body')} onChange={txt('body')} hint={para} />
          <Field label="Frase in evidenza" multiline rows={2} value={val('quote')} onChange={txt('quote')} />
          <MultiImage label="Fotografie (dettagli di cuciture, ricami e componenti)" value={(c as SectionContent['idea']).images}
            onChange={(v) => set({ ...c, images: v })} hint="Ne vengono mostrate fino a 3: la prima è la più grande." />
        </>
      )
    case 'process': {
      const pc = c as SectionContent['process']
      const setSteps = (steps: SectionContent['process']['steps']) => set({ ...c, steps })
      const upd = (i: number, patch: Partial<SectionContent['process']['steps'][number]>) =>
        setSteps(pc.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)))
      const move = (i: number, d: number) => {
        const next = [...pc.steps]
        ;[next[i], next[i + d]] = [next[i + d], next[i]]
        setSteps(next)
      }
      return (
        <>
          <Field label="Titolo" value={pc.title} onChange={(v) => set({ ...c, title: v })} />
          <Field label="Introduzione" value={pc.intro} onChange={(v) => set({ ...c, intro: v })} />
          <ol className="space-y-4">
            {pc.steps.map((s, i) => (
              <li key={i} className="rounded-xl border border-line bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-lg text-terracotta">Fase {i + 1}</span>
                  <div className="flex">
                    <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Sposta su"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" className="icon-btn" disabled={i === pc.steps.length - 1} onClick={() => move(i, 1)} aria-label="Sposta giù"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" className="icon-btn hover:!text-terracotta" onClick={() => confirm('Rimuovere questa fase?') && setSteps(pc.steps.filter((_, j) => j !== i))} aria-label="Rimuovi fase"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="space-y-4">
                  <Field label="Titolo della fase" value={s.title} onChange={(v) => upd(i, { title: v })} />
                  <Field label="Descrizione" multiline rows={2} value={s.body} onChange={(v) => upd(i, { body: v })} />
                  <SingleImage label="Fotografia" value={s.image} onChange={(v) => upd(i, { image: v })} hint="Facoltativa: senza foto la fase appare come scheda numerata." />
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="inline-flex items-center gap-1.5 text-sm font-semibold text-bark hover:text-ink"
            onClick={() => setSteps([...pc.steps, { title: '', body: '', image: '' }])}>
            <Plus className="h-4 w-4" /> Aggiungi fase
          </button>
        </>
      )
    }
    case 'models':
    case 'colors':
      return (
        <>
          <Field label="Titolo" value={val('title')} onChange={txt('title')} />
          <Field label="Introduzione" multiline rows={2} value={val('intro')} onChange={txt('intro')} />
          <p className="field-hint">{k === 'models' ? 'I modelli si gestiscono dalla scheda «Modelli».' : 'Le fantasie si gestiscono dalla scheda «Colori».'}</p>
        </>
      )
    case 'technical':
      return (
        <>
          <Field label="Titolo" value={val('title')} onChange={txt('title')} />
          <Field label="Testo" multiline rows={6} value={val('body')} onChange={txt('body')} hint={para} />
          <MultiImage label="Fotografie ravvicinate di gancetti e accessori" value={(c as SectionContent['technical']).images}
            onChange={(v) => set({ ...c, images: v })} hint="Ne vengono mostrate fino a 4." />
        </>
      )
    case 'about':
      return (
        <>
          <Field label="Titolo" value={val('title')} onChange={txt('title')} />
          <Field label="Testo" multiline rows={10} value={val('body')} onChange={txt('body')} hint={para} />
          <SingleImage label="La tua fotografia" value={val('image')} onChange={txt('image')} hint="Facoltativa." />
        </>
      )
    case 'contact':
      return (
        <>
          <Field label="Titolo" value={val('title')} onChange={txt('title')} />
          <Field label="Testo introduttivo" multiline rows={2} value={val('intro')} onChange={txt('intro')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome" value={val('name')} onChange={txt('name')} />
            <Field label="Comunità" value={val('community')} onChange={txt('community')} />
            <Field label="Email" type="email" value={val('email')} onChange={txt('email')} />
            <Field label="Instagram (senza @)" value={val('instagram')} onChange={(v) => txt('instagram')(v.replace(/^@/, '').trim())} />
          </div>
        </>
      )
  }
  return null
}

// ---------------------------------------------------------------------------
// Pagina
// ---------------------------------------------------------------------------
const ALWAYS_VISIBLE: SectionKey[] = ['hero', 'contact']

export function HomepageAdmin() {
  const toast = useToast()
  const [data, setData] = useState<Homepage | null>(null)
  const [saved, setSaved] = useState<Homepage | null>(null)
  const [saving, setSaving] = useState<SectionKey | null>(null)

  useEffect(() => {
    supabase.from('homepage_content').select('section, content, is_visible').then(({ data: rows, error }) => {
      if (error) toast('error', error.message)
      const hp = buildHomepage(rows ?? [])
      setData(hp)
      setSaved(hp)
    })
  }, [toast])

  if (!data || !saved) return <Spinner />

  const save = async (key: SectionKey) => {
    setSaving(key)
    const s = data[key]
    const { error } = await supabase
      .from('homepage_content')
      .upsert({ section: key, content: s.content, is_visible: s.is_visible }, { onConflict: 'section' })
    setSaving(null)
    if (error) return toast('error', error.message)
    // cancella dallo Storage le foto tolte da questa sezione
    const now = new Set(sectionImages(s.content))
    const removed = sectionImages(saved[key].content).filter((p) => !now.has(p))
    await deleteStorageFiles(removed).catch((e) => toast('error', e.message))
    setSaved({ ...saved, [key]: s })
    toast('ok', `Sezione «${SECTION_LABELS[key]}» salvata`)
  }

  return (
    <div>
      <h1 className="text-3xl font-medium text-ink">Homepage</h1>
      <p className="mb-6 text-sm text-muted">Modifica testi e fotografie di ogni sezione, poi premi «Salva sezione».</p>
      <div className="space-y-5">
        {SECTION_ORDER.map((key) => {
          const s = data[key]
          const dirty = JSON.stringify(s) !== JSON.stringify(saved[key])
          return (
            <details key={key} className="card group !p-0" open={key === 'hero'}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <span className="font-display text-xl text-ink">{SECTION_LABELS[key]}</span>
                <span className="flex items-center gap-2 text-xs font-semibold">
                  {dirty && <span className="text-terracotta">Non salvata</span>}
                  {!s.is_visible && <span className="rounded-full bg-terracotta/15 px-2 py-0.5 text-terracotta">Nascosta</span>}
                  <ArrowDown className="h-4 w-4 text-bark transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <div className="space-y-5 border-t border-line/70 px-5 py-5 sm:px-6">
                {!ALWAYS_VISIBLE.includes(key) && (
                  <Toggle checked={s.is_visible} onChange={(v) => setData({ ...data, [key]: { ...s, is_visible: v } })}
                    label="Sezione visibile sul sito" />
                )}
                <SectionFields k={key} c={s.content} set={(c) => setData({ ...data, [key]: { ...s, content: c } })} />
                <div className="flex justify-end gap-3 pt-2">
                  {dirty && (
                    <button type="button" className="btn btn-outline" onClick={() => setData({ ...data, [key]: saved[key] })}>Annulla</button>
                  )}
                  <button type="button" className="btn btn-primary" disabled={!dirty || saving === key} onClick={() => save(key)}>
                    {saving === key && <Loader2 className="h-4 w-4 animate-spin" />} Salva sezione
                  </button>
                </div>
              </div>
            </details>
          )
        })}
      </div>
    </div>
  )
}
