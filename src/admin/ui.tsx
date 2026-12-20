import { createContext, useCallback, useContext, useId, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, CircleAlert, CircleCheck, Loader2, Plus, X } from 'lucide-react'

// ---------------------------------------------------------------------------
// Notifiche ("Salvato", errori)
// ---------------------------------------------------------------------------
type Toast = { id: number; kind: 'ok' | 'error'; text: string }
const ToastCtx = createContext<(kind: Toast['kind'], text: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, kind, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 8000 : 3000)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'}
            className={`flex max-w-md items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${t.kind === 'ok' ? 'bg-ink text-paper' : 'bg-terracotta text-paper'}`}>
            {t.kind === 'ok' ? <CircleCheck className="h-5 w-5 shrink-0" /> : <CircleAlert className="h-5 w-5 shrink-0" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

// ---------------------------------------------------------------------------
// Campi
// ---------------------------------------------------------------------------
interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  placeholder?: string
  multiline?: boolean
  rows?: number
  required?: boolean
  type?: string
}

export function Field({ label, value, onChange, hint, placeholder, multiline, rows = 4, required, type = 'text' }: FieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {required && <span className="text-terracotta">*</span>}
      </label>
      {multiline ? (
        <textarea id={id} className="input leading-relaxed" rows={rows} value={value} placeholder={placeholder} required={required}
          onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={type} className="input" value={value} placeholder={placeholder} required={required}
          onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-sage' : 'bg-line'}`}>
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </label>
    </div>
  )
}

/** Elenco di voci modificabili (caratteristiche, varianti…). */
export function ListEditor({ label, items, onChange, placeholder, hint }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string; hint?: string }) {
  const update = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)))
  const move = (i: number, d: number) => {
    const next = [...items]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      {hint && <p className="field-hint -mt-1 mb-2">{hint}</p>}
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <input className="input" value={item} placeholder={placeholder} aria-label={`${label} ${i + 1}`} onChange={(e) => update(i, e.target.value)} />
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Sposta su"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" className="icon-btn" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Sposta giù"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" className="icon-btn hover:!text-terracotta" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Rimuovi"><X className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...items, ''])} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-bark hover:text-ink">
        <Plus className="h-4 w-4" /> Aggiungi
      </button>
    </fieldset>
  )
}

export function Spinner({ label = 'Caricamento…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-bark" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> {label}
    </div>
  )
}

export function SaveBar({ saving, dirty, onSave, label = 'Salva modifiche' }: { saving: boolean; dirty: boolean; onSave: () => void; label?: string }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-8 flex items-center justify-end gap-3 border-t border-line bg-cream/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      {dirty && !saving && <span className="text-sm text-terracotta">Modifiche non salvate</span>}
      <button type="button" className="btn btn-primary" disabled={saving || !dirty} onClick={onSave}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} {saving ? 'Salvataggio…' : label}
      </button>
    </div>
  )
}

/** Normalizza un elenco: toglie spazi e voci vuote. */
export const cleanList = (items: string[]) => items.map((s) => s.trim()).filter(Boolean)
