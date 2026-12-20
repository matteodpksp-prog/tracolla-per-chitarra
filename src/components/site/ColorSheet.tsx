import { Link } from 'react-router-dom'
import { Modal } from '../ui/Modal'
import { Gallery } from '../ui/Gallery'
import { Paragraphs } from '../ui/Paragraphs'
import { useSite } from './SiteContext'
import { AvailabilityBadge } from './Sections'
import { sortImages } from '../../lib/images'
import type { Color } from '../../lib/types'

/** Scheda di una fantasia: foto grandi, descrizione e modelli su cui è disponibile. */
export function ColorSheet({ color, onClose }: { color: Color | null; onClose: () => void }) {
  const { data } = useSite()
  const models = color ? data.products.filter((p) => color.product_colors.some((pc) => pc.product_id === p.id)) : []
  return (
    <Modal open={!!color} onClose={onClose} label={color ? `Fantasia ${color.name}` : 'Fantasia'}>
      {color && (
        <div className="grid gap-8 p-5 pt-16 sm:p-8 md:grid-cols-2">
          <Gallery images={sortImages(color.color_images)} fallbackAlt={color.name} />
          <div>
            <p className="eyebrow mb-2">Fantasia</p>
            <h2 className="text-4xl font-medium text-ink">{color.name}</h2>
            <div className="mt-3"><AvailabilityBadge color={color} /></div>
            <div className="stitch my-6 w-16" aria-hidden="true" />
            {color.description && <Paragraphs text={color.description} className="space-y-4 text-lg leading-relaxed text-bark" />}
            {color.details && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Dettagli</h3>
                <Paragraphs text={color.details} className="mt-2 space-y-3 leading-relaxed text-bark" />
              </div>
            )}
            {color.embroidery_details && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Il ricamo</h3>
                <Paragraphs text={color.embroidery_details} className="mt-2 space-y-3 leading-relaxed text-bark" />
              </div>
            )}
            {models.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold tracking-wider text-ink uppercase font-sans">Disponibile sui modelli</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {models.map((m) => (
                    <li key={m.id}>
                      <Link to={`/modelli/${m.slug}`} onClick={onClose} className="inline-block rounded-full border border-line bg-cream px-4 py-2 text-sm font-medium text-ink hover:border-ink">
                        {m.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link to="/#contatti" onClick={onClose} className="btn btn-primary mt-8 w-full sm:w-auto">
              Chiedi informazioni
            </Link>
          </div>
        </div>
      )}
    </Modal>
  )
}
