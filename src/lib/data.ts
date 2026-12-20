import { useCallback, useEffect, useState } from 'react'
import { buildHomepage } from './defaults'
import { supabase, isSupabaseConfigured } from './supabase'
import type { Color, Homepage, Product } from './types'

export interface SiteData {
  homepage: Homepage
  products: Product[]
  colors: Color[]
}

const PRODUCT_SELECT = '*, product_images(*), product_colors(color_id)'
const COLOR_SELECT = '*, color_images(*), product_colors(product_id)'

/** Legge tutti i contenuti del sito da Supabase (rispettando le policy RLS). */
export async function fetchSiteData(): Promise<SiteData> {
  if (!isSupabaseConfigured) throw new Error('Supabase non è configurato (variabili VITE_SUPABASE_*).')
  const [home, products, colors] = await Promise.all([
    supabase.from('homepage_content').select('section, content, is_visible'),
    supabase.from('products').select(PRODUCT_SELECT).order('sort_order').order('created_at'),
    supabase.from('colors').select(COLOR_SELECT).order('sort_order').order('created_at'),
  ])
  const err = home.error ?? products.error ?? colors.error
  if (err) throw new Error(err.message)
  return {
    homepage: buildHomepage(home.data ?? []),
    products: (products.data ?? []) as Product[],
    colors: (colors.data ?? []) as Color[],
  }
}

type State = { status: 'loading' } | { status: 'error'; error: string } | { status: 'ready'; data: SiteData }

export function useSiteData() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const load = useCallback(() => {
    fetchSiteData()
      .then((data) => setState({ status: 'ready', data }))
      .catch((e: Error) => setState({ status: 'error', error: e.message }))
  }, [])
  useEffect(load, [load])
  return { state, reload: load }
}

/** Sessione corrente + verifica che l'utente sia nella tabella admin_users. */
export function useAdminSession() {
  const [state, setState] = useState<{ loading: boolean; email: string | null; isAdmin: boolean }>({
    loading: true,
    email: null,
    isAdmin: false,
  })

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState({ loading: false, email: null, isAdmin: false })
      return
    }
    let active = true
    const check = async (userId: string | undefined, email: string | null) => {
      if (!userId) return active && setState({ loading: false, email: null, isAdmin: false })
      const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle()
      if (active) setState({ loading: false, email, isAdmin: !!data })
    }
    supabase.auth.getSession().then(({ data }) => check(data.session?.user.id, data.session?.user.email ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // rimanda il controllo fuori dalla callback, come raccomandato da supabase-js
      setTimeout(() => check(session?.user.id, session?.user.email ?? null), 0)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return state
}
