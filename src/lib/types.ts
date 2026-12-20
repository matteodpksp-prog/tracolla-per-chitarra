// Tipi condivisi tra sito pubblico e dashboard. Rispecchiano le tabelle in
// supabase/migrations/0001_schema.sql.

export type Availability = 'disponibile' | 'su_richiesta' | 'esaurito'

export interface ImageRow {
  id: string
  storage_path: string
  alt: string
  is_main: boolean
  sort_order: number
}

export interface Product {
  id: string
  slug: string
  name: string
  short_description: string
  description: string
  features: string[]
  embroidery_notes: string
  variants: string[]
  is_visible: boolean
  sort_order: number
  product_images: ImageRow[]
  product_colors: { color_id: string }[]
}

export interface Color {
  id: string
  slug: string
  name: string
  description: string
  details: string
  embroidery_details: string
  availability: Availability | null
  swatch: string | null
  is_visible: boolean
  sort_order: number
  color_images: ImageRow[]
  product_colors: { product_id: string }[]
}

export interface ProcessStep {
  title: string
  body: string
  image: string
}

/** Contenuto di ogni sezione della homepage (colonna JSON `content`). */
export interface SectionContent {
  hero: { eyebrow: string; title: string; subtitle: string; description: string; cta_label: string; image: string }
  announcement: { text: string; link_label: string; link_url: string }
  idea: { title: string; body: string; quote: string; images: string[] }
  process: { title: string; intro: string; steps: ProcessStep[] }
  models: { title: string; intro: string }
  colors: { title: string; intro: string }
  technical: { title: string; body: string; images: string[] }
  about: { title: string; body: string; image: string }
  contact: { title: string; intro: string; name: string; community: string; email: string; instagram: string }
}

export type SectionKey = keyof SectionContent

export interface Section<K extends SectionKey = SectionKey> {
  section: K
  content: SectionContent[K]
  is_visible: boolean
}

export type Homepage = { [K in SectionKey]: Section<K> }

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  disponibile: 'Disponibile',
  su_richiesta: 'Su richiesta',
  esaurito: 'Momentaneamente esaurito',
}
