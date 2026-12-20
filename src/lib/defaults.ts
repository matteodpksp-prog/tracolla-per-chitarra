import type { Homepage, SectionContent, SectionKey } from './types'

// Valori di riserva usati se una sezione manca nel database (es. prima del seed)
// o se un campo è vuoto. Il contenuto "vero" si modifica dalla dashboard.
export const DEFAULT_CONTENT: SectionContent = {
  hero: {
    eyebrow: 'Fatte a mano · IV Com. Porcia',
    title: 'Tracolla per chitarra',
    subtitle: 'Realizzate interamente a mano.',
    description:
      'Tracolle artigianali per chitarra, progettate e realizzate personalmente, dalla cucitura alla stampa 3D dei componenti.',
    cta_label: 'Scopri i modelli',
    image: 'photos/tracolla-2428.jpg',
  },
  announcement: { text: '', link_label: '', link_url: '' },
  idea: { title: 'La nostra idea', body: '', quote: '', images: [] },
  process: { title: 'Come sono realizzate', intro: '', steps: [] },
  models: { title: 'Scopri i modelli', intro: '' },
  colors: { title: 'Scopri i colori', intro: '' },
  technical: { title: 'Dettagli tecnici', body: '', images: [] },
  about: { title: 'Chi sono', body: '', image: '' },
  contact: {
    title: 'Per info e ordinazioni',
    intro: '',
    name: 'Matteo',
    community: 'IV Com. Porcia',
    email: 'matteo.dp.ksp@gmail.com',
    instagram: 'tika_74_',
  },
}

export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: 'Copertina',
  announcement: 'Comunicazione',
  idea: 'La nostra idea',
  process: 'Come sono realizzate',
  models: 'Scopri i modelli',
  colors: 'Scopri i colori',
  technical: 'Dettagli tecnici',
  about: 'Chi sono',
  contact: 'Contatti',
}

export const SECTION_ORDER: SectionKey[] = [
  'hero', 'announcement', 'idea', 'process', 'models', 'colors', 'technical', 'about', 'contact',
]

/** Unisce le righe del DB con i valori di riserva, campo per campo. */
export function buildHomepage(rows: { section: string; content: unknown; is_visible: boolean }[]): Homepage {
  const out = {} as Record<SectionKey, { section: SectionKey; content: unknown; is_visible: boolean }>
  for (const key of SECTION_ORDER) {
    const row = rows.find((r) => r.section === key)
    out[key] = {
      section: key,
      content: { ...DEFAULT_CONTENT[key], ...((row?.content as object) ?? {}) },
      // la comunicazione è spenta di default, le altre sezioni accese
      is_visible: row ? row.is_visible : key !== 'announcement',
    }
  }
  return out as unknown as Homepage
}
