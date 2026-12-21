import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, Mail } from 'lucide-react'
import { useSite, HiddenBadge } from './SiteContext'
import { Photo } from '../ui/Photo'
import { Paragraphs } from '../ui/Paragraphs'
import { SectionHeading } from '../ui/SectionHeading'
import { InstagramIcon } from '../ui/InstagramIcon'
import { ColorSheet } from './ColorSheet'
import { mainImage } from '../../lib/images'
import { AVAILABILITY_LABEL, type Color } from '../../lib/types'
import { stagger } from '../../lib/motion'
import type { CSSProperties } from 'react'

const i = (n: number) => ({ '--i': n }) as CSSProperties

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'

/** Badge "Nascosto" per le sezioni spente, visibile solo in anteprima. */
function SectionHidden({ hidden }: { hidden: boolean }) {
  const { preview } = useSite()
  if (!preview || !hidden) return null
  return (
    <div className={`${wrap} pt-6`}>
      <HiddenBadge hidden />
      <span className="ml-2 text-sm text-muted">Questa sezione non è visibile sul sito pubblico.</span>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Announcement() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.announcement
  if (!isVisibleSection('announcement') || !s.content.text.trim()) return null
  return (
    <div className="bg-bark px-5 py-2.5 text-center text-sm text-paper">
      <HiddenBadge hidden={!s.is_visible} /> {s.content.text}
      {s.content.link_url && (
        <a href={s.content.link_url} className="ml-2 font-semibold underline underline-offset-4">
          {s.content.link_label || 'Scopri di più'}
        </a>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Hero() {
  const h = useSite().data.homepage.hero.content
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden">
      <div className={`${wrap} grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20`}>
        <div className="hero-in">
          {h.eyebrow && <p className="eyebrow mb-5" style={i(0)}>{h.eyebrow}</p>}
          <h1 id="hero-title" style={i(1)} className="text-5xl leading-[0.95] font-semibold tracking-tight text-ink uppercase sm:text-7xl">
            {h.title}
          </h1>
          <p className="mt-5 font-display text-2xl text-bark italic sm:text-3xl" style={i(2)}>{h.subtitle}</p>
          <div className="stitch my-7 w-24" aria-hidden="true" style={i(3)} />
          <p className="max-w-md text-lg leading-relaxed text-bark" style={i(4)}>{h.description}</p>
          <div style={i(5)}>
            <Link to="/#modelli" className="btn btn-primary mt-8 !px-7 !py-3.5 uppercase">
              {h.cta_label || 'Scopri i modelli'} <ArrowDown className="nudge h-4 w-4" />
            </Link>
          </div>
        </div>
        {h.image && (
          <div data-parallax="0.05" className="mx-auto w-full max-w-md lg:max-w-none">
            <div className="hero-photo stitch-box relative overflow-hidden rounded-[2rem]">
              <Photo path={h.image} alt="Tracolla montata su una chitarra" eager className="aspect-[4/5] w-full" />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
export function Idea() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.idea
  if (!isVisibleSection('idea')) return null
  const [first, ...rest] = s.content.images.filter(Boolean)
  return (
    <section id="idea" aria-labelledby="idea-title" className="bg-paper">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <SectionHeading id="idea-title" eyebrow="Fatto a mano" title={s.content.title} />
          <div data-reveal>
            <Paragraphs text={s.content.body} className="space-y-5 text-lg leading-relaxed text-bark" />
          </div>
          {s.content.quote && (
            <blockquote data-reveal style={stagger(2)} className="mt-10 border-l-2 border-dashed border-terracotta/60 pl-5 font-display text-xl leading-snug text-ink italic">
              {s.content.quote}
            </blockquote>
          )}
        </div>
        {first && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div data-reveal="zoom" className="col-span-2 overflow-hidden rounded-2xl">
              <Photo path={first} alt="Tracolle artigianali" className={`w-full ${rest.length ? 'aspect-[4/3]' : 'aspect-[4/5]'}`} />
            </div>
            {rest.slice(0, 2).map((p, n) => (
              <div key={p} data-reveal style={stagger(n + 1, 140)} className="overflow-hidden rounded-2xl">
                <Photo path={p} alt="Dettaglio di cuciture e componenti" className="aspect-square w-full" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
export function Process() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.process
  if (!isVisibleSection('process') || !s.content.steps.length) return null
  return (
    <section id="lavorazione" aria-labelledby="process-title">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} py-20 sm:py-28`}>
        <SectionHeading id="process-title" eyebrow="Passo dopo passo" title={s.content.title} intro={s.content.intro} />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {s.content.steps.map((step, i) => (
            <li key={i} data-reveal style={stagger(i % 3, 120)} className={`lift flex flex-col overflow-hidden rounded-2xl ${step.image ? 'border border-line/70 bg-paper' : 'stitch-box bg-sand/70'}`}>
              {step.image && <Photo path={step.image} alt={step.title} className="aspect-[4/3] w-full" />}
              {/* senza foto: numero grande e testo in basso, la scheda resta piena */}
              <div className={`flex flex-1 flex-col p-6 ${step.image ? '' : 'justify-between gap-8 sm:p-8'}`}>
                <span className={`font-display font-light text-terracotta/80 ${step.image ? 'text-4xl' : 'text-7xl sm:text-8xl'}`} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="mt-2 text-xl font-medium text-ink">{step.title}</h3>
                  {step.body && <p className="mt-2 leading-relaxed text-bark">{step.body}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
function Swatches({ colors }: { colors: Color[] }) {
  if (!colors.length) return null
  return (
    <div className="flex items-center gap-1.5" aria-label={`Fantasie: ${colors.map((c) => c.name).join(', ')}`}>
      {colors.map((c) => {
        const img = mainImage(c.color_images)
        return (
          <span key={c.id} title={c.name} className="h-6 w-6 overflow-hidden rounded-full ring-2 ring-paper" style={{ background: c.swatch ?? '#d6c4a6' }}>
            {img && <Photo path={img.storage_path} alt="" className="h-full w-full scale-[2.5]" />}
          </span>
        )
      })}
    </div>
  )
}

export function Models() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.models
  if (!isVisibleSection('models')) return null
  return (
    <section id="modelli" aria-labelledby="models-title" className="bg-sand/60">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} py-20 sm:py-28`}>
        <SectionHeading id="models-title" eyebrow="La collezione" title={s.content.title} intro={s.content.intro} />
        {data.products.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-10 text-center text-bark">
            I modelli saranno pubblicati a breve. Nel frattempo scrivimi per informazioni!
          </p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((p, n) => {
              const img = mainImage(p.product_images)
              const colors = data.colors.filter((c) => p.product_colors.some((pc) => pc.color_id === c.id))
              return (
                <li key={p.id} data-reveal style={stagger(n % 3, 120)}>
                  <Link to={`/modelli/${p.slug}`} className="lift group block overflow-hidden rounded-2xl bg-paper shadow-sm ring-1 ring-line/60">
                    <div className="overflow-hidden">
                      {img ? (
                        <Photo path={img.storage_path} alt={img.alt || p.name} className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex aspect-[4/5] items-center justify-center bg-sand text-sm text-muted">Foto in arrivo</div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-2xl font-medium text-ink">{p.name}</h3>
                        <HiddenBadge hidden={!p.is_visible} />
                      </div>
                      {p.short_description && <p className="mt-2 leading-relaxed text-bark">{p.short_description}</p>}
                      <div className="mt-5 flex items-center justify-between">
                        <Swatches colors={colors} />
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
                          Dettagli <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
export function AvailabilityBadge({ color }: { color: Color }) {
  if (!color.availability) return null
  const tone =
    color.availability === 'disponibile' ? 'bg-sage/25 text-ink' : color.availability === 'esaurito' ? 'bg-ink/10 text-muted' : 'bg-terracotta/15 text-terracotta'
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{AVAILABILITY_LABEL[color.availability]}</span>
}

export function ColorCard({ color, onOpen }: { color: Color; onOpen: () => void }) {
  const img = mainImage(color.color_images)
  return (
    <button type="button" onClick={onOpen} className="group block w-full text-left" aria-haspopup="dialog">
      <div className="overflow-hidden rounded-2xl bg-sand">
        {img ? (
          <Photo path={img.storage_path} alt={img.alt || color.name} className="aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-[1.04]" />
        ) : (
          <div className="aspect-[3/4] w-full" style={{ background: color.swatch ?? undefined }} />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {color.swatch && <span className="h-3 w-3 rounded-full ring-1 ring-ink/10" style={{ background: color.swatch }} aria-hidden="true" />}
        <h3 className="font-display text-xl text-ink group-hover:underline group-hover:underline-offset-4">{color.name}</h3>
        <HiddenBadge hidden={!color.is_visible} />
      </div>
      <div className="mt-1"><AvailabilityBadge color={color} /></div>
    </button>
  )
}

export function Colors() {
  const { data, isVisibleSection } = useSite()
  const [openId, setOpenId] = useState<string | null>(null)
  const s = data.homepage.colors
  if (!isVisibleSection('colors')) return null
  const open = data.colors.find((c) => c.id === openId) ?? null
  return (
    <section id="colori" aria-labelledby="colors-title">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} py-20 sm:py-28`}>
        <SectionHeading id="colors-title" eyebrow="Tessuti e ricami" title={s.content.title} intro={s.content.intro} />
        {data.colors.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-10 text-center text-bark">Le fantasie saranno pubblicate a breve.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {data.colors.map((c, n) => (
              <li key={c.id} data-reveal style={stagger(n % 3, 120)}>
                <ColorCard color={c} onOpen={() => setOpenId(c.id)} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <ColorSheet color={open} onClose={() => setOpenId(null)} />
    </section>
  )
}

// ---------------------------------------------------------------------------
export function Technical() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.technical
  if (!isVisibleSection('technical')) return null
  const images = s.content.images.filter(Boolean)
  return (
    <section id="dettagli" aria-labelledby="tech-title" className="bg-ink text-sand">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-16`}>
        <div data-reveal="left">
          <p className="eyebrow mb-3 !text-sand/60">Progettati e stampati in 3D</p>
          <h2 id="tech-title" className="text-4xl leading-tight font-medium text-paper sm:text-5xl">
            {s.content.title}
          </h2>
          <div className="stitch mt-5 w-20 !border-sand/40" aria-hidden="true" />
          <Paragraphs text={s.content.body} className="mt-6 space-y-5 text-lg leading-relaxed text-sand/90" />
        </div>
        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {images.slice(0, 4).map((p, n) => (
              <div key={p} data-reveal="zoom" style={stagger(n, 130)}
                className={`overflow-hidden rounded-2xl ${n === 0 && images.length % 2 === 1 ? 'col-span-2' : ''}`}>
                <Photo path={p} alt="Dettaglio del gancetto stampato in 3D"
                  className={`w-full transition-transform duration-700 hover:scale-[1.04] ${n === 0 && images.length % 2 === 1 ? 'aspect-[16/10]' : 'aspect-square'}`} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
export function About() {
  const { data, isVisibleSection } = useSite()
  const s = data.homepage.about
  if (!isVisibleSection('about')) return null
  return (
    <section id="chi-sono" aria-labelledby="about-title" className="bg-paper">
      <SectionHidden hidden={!s.is_visible} />
      <div className={`${wrap} grid items-center gap-12 py-20 sm:py-28 ${s.content.image ? 'lg:grid-cols-[0.8fr_1fr] lg:gap-20' : ''}`}>
        {s.content.image && (
          <div data-reveal="left" className="stitch-box mx-auto w-full max-w-sm overflow-hidden rounded-[2rem]">
            <Photo path={s.content.image} alt="Matteo" className="aspect-[4/5] w-full" />
          </div>
        )}
        <div className={s.content.image ? '' : 'mx-auto max-w-2xl'}>
          <SectionHeading id="about-title" eyebrow="La persona dietro le tracolle" title={s.content.title} />
          <div data-reveal style={stagger(1)}>
            <Paragraphs text={s.content.body} className="space-y-5 text-lg leading-relaxed text-bark" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
export function Contact() {
  const c = useSite().data.homepage.contact.content
  return (
    <section id="contatti" aria-labelledby="contact-title" className="bg-cream">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div data-reveal="zoom" className="stitch-box mx-auto max-w-3xl rounded-[2rem] bg-sand px-6 py-14 text-center sm:px-14">
          <p className="eyebrow mb-3">Contatti</p>
          <h2 id="contact-title" className="text-4xl font-medium text-ink uppercase sm:text-5xl">{c.title}</h2>
          <p className="mt-5 font-display text-2xl text-ink">
            {c.name} <span className="text-bark italic">· {c.community}</span>
          </p>
          {c.intro && <p className="mx-auto mt-4 max-w-lg leading-relaxed text-bark">{c.intro}</p>}
          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a href={`mailto:${c.email}?subject=${encodeURIComponent('Informazioni tracolla per chitarra')}`} className="btn btn-primary group !py-4 text-base">
              <Mail className="h-5 w-5 transition-transform group-hover:-rotate-12" /> Scrivimi una email
            </a>
            <a href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-4 text-base">
              <InstagramIcon /> @{c.instagram}
            </a>
          </div>
          <p className="mt-6 text-sm break-all text-muted">
            <a href={`mailto:${c.email}`} className="underline-offset-4 hover:underline">{c.email}</a>
          </p>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
const MARQUEE = ['Realizzate interamente a mano', 'Gancetto stampato in 3D', 'Tessuti e ricami', 'Lunghezza regolabile']

/** Nastro di parole che scorre lentamente tra l'hero e le sezioni. */
export function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {MARQUEE.map((w) => (
        <li key={w} className="flex items-center whitespace-nowrap">
          <span className="px-6 font-display text-lg text-paper italic sm:text-xl">{w}</span>
          <span className="text-terracotta" aria-hidden="true">✦</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee overflow-hidden bg-bark py-4">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
