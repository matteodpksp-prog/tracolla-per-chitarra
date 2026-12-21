import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Mail } from 'lucide-react'
import { useSite, HiddenBadge } from '../components/site/SiteContext'
import { ColorCard } from '../components/site/Sections'
import { ColorSheet } from '../components/site/ColorSheet'
import { Gallery } from '../components/ui/Gallery'
import { Paragraphs } from '../components/ui/Paragraphs'
import { InstagramIcon } from '../components/ui/InstagramIcon'
import { sortImages } from '../lib/images'
import NotFound from './NotFound'

/** Pagina di dettaglio di un modello: /modelli/:slug */
export default function ProductPage() {
  const { slug } = useParams()
  const { data } = useSite()
  const [openColor, setOpenColor] = useState<string | null>(null)
  const product = data.products.find((p) => p.slug === slug)

  useEffect(() => {
    if (product) document.title = `${product.name} — Tracolla per Chitarra`
    return () => {
      document.title = 'Tracolla per Chitarra — realizzate interamente a mano'
    }
  }, [product])

  if (!product) return <NotFound />

  const colors = data.colors.filter((c) => product.product_colors.some((pc) => pc.color_id === c.id))
  const contact = data.homepage.contact.content
  const subject = encodeURIComponent(`Informazioni su: ${product.name}`)

  return (
    <article className="page-in mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <Link to="/#modelli" className="inline-flex items-center gap-2 text-sm font-medium text-bark hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Tutti i modelli
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Gallery images={sortImages(product.product_images)} fallbackAlt={product.name} />

        <div>
          <p className="eyebrow mb-3">Modello</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl leading-tight font-medium text-ink sm:text-5xl">{product.name}</h1>
            <HiddenBadge hidden={!product.is_visible} />
          </div>
          {product.short_description && <p className="mt-4 font-display text-xl text-bark italic">{product.short_description}</p>}
          <div className="stitch my-7 w-20" aria-hidden="true" />
          {product.description && <Paragraphs text={product.description} className="space-y-4 text-lg leading-relaxed text-bark" />}

          {product.features.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Caratteristiche</h2>
              <ul className="mt-3 space-y-2.5">
                {product.features.map((f) => (
                  <li key={f} className="flex gap-3 text-bark">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-sage" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.embroidery_notes && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Il ricamo</h2>
              <Paragraphs text={product.embroidery_notes} className="mt-2 space-y-3 leading-relaxed text-bark" />
            </div>
          )}

          {product.variants.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Varianti</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <li key={v} className="rounded-full border border-line bg-paper px-4 py-1.5 text-sm text-ink">{v}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 rounded-2xl bg-sand p-6">
            <p className="font-display text-xl text-ink">Ti piace questo modello?</p>
            <p className="mt-1 text-bark">Scrivimi indicando la fantasia che preferisci.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={`mailto:${contact.email}?subject=${subject}`} className="btn btn-primary">
                <Mail className="h-4 w-4" /> Email
              </a>
              <a href={`https://instagram.com/${contact.instagram}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            </div>
          </div>
        </div>
      </div>

      {colors.length > 0 && (
        <section aria-labelledby="product-colors" className="mt-20">
          <h2 id="product-colors" className="text-3xl font-medium text-ink sm:text-4xl">Colori disponibili</h2>
          <div className="stitch mt-4 mb-8 w-16" aria-hidden="true" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {colors.map((c) => (
              <li key={c.id}>
                <ColorCard color={c} onOpen={() => setOpenColor(c.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <ColorSheet color={colors.find((c) => c.id === openColor) ?? null} onClose={() => setOpenColor(null)} />
    </article>
  )
}
