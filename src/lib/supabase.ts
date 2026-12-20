import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** true se le variabili d'ambiente di Supabase sono state impostate. */
export const isSupabaseConfigured = Boolean(url && anonKey)

// La anon/publishable key è pubblica per definizione: la protezione dei dati
// è affidata alle Row Level Security policies definite in supabase/migrations.
export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'missing-key', {
  auth: { persistSession: true, autoRefreshToken: true },
})

export const SUPABASE_URL = url ?? ''
export const IMAGES_BUCKET = 'images'
