import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAdminSession, useSiteData, type SiteData } from '../../lib/data'
import type { SectionKey } from '../../lib/types'

interface SiteContextValue {
  data: SiteData
  /** true quando l'admin sta guardando l'anteprima: mostra anche i contenuti nascosti */
  preview: boolean
  isVisibleSection: (key: SectionKey) => boolean
}

const Ctx = createContext<SiteContextValue | null>(null)

export function useSite() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSite fuori da SiteProvider')
  return v
}

export function SiteProvider({ children }: { children: (state: 'loading' | 'error' | 'ready', error?: string) => ReactNode }) {
  const { state } = useSiteData()
  const [params] = useSearchParams()
  const session = useAdminSession()
  const wantsPreview = params.get('anteprima') === '1'
  const preview = wantsPreview && session.isAdmin

  const value = useMemo<SiteContextValue | null>(() => {
    if (state.status !== 'ready') return null
    const d = state.data
    // L'admin collegato riceve dal DB anche le righe nascoste: fuori dall'anteprima
    // le filtriamo, così vede il sito esattamente come un visitatore.
    const data: SiteData = preview
      ? d
      : {
          homepage: d.homepage,
          products: d.products.filter((p) => p.is_visible),
          colors: d.colors.filter((c) => c.is_visible),
        }
    return {
      data,
      preview,
      isVisibleSection: (key) => preview || d.homepage[key].is_visible,
    }
  }, [state, preview])

  return (
    <>
      {wantsPreview && !session.loading && (
        <div className={`px-4 py-2 text-center text-sm font-medium ${preview ? 'bg-indigo text-paper' : 'bg-terracotta text-paper'}`} role="status">
          {preview
            ? 'Anteprima: stai vedendo anche i contenuti nascosti (segnati come «Nascosto»).'
            : 'Anteprima non disponibile: accedi alla dashboard con l’account amministratore.'}
        </div>
      )}
      <Ctx.Provider value={value}>{children(state.status, state.status === 'error' ? state.error : undefined)}</Ctx.Provider>
    </>
  )
}

/** Etichetta mostrata in anteprima sugli elementi non pubblicati. */
export function HiddenBadge({ hidden }: { hidden: boolean }) {
  const { preview } = useSite()
  if (!preview || !hidden) return null
  return <span className="rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-semibold text-paper">Nascosto</span>
}
