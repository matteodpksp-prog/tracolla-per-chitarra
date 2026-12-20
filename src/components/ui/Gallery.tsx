import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { imageUrl } from '../../lib/images'
import type { ImageRow } from '../../lib/types'

/**
 * Galleria fotografica: foto grande scorrevole (swipe su smartphone grazie
 * allo scroll-snap), frecce su desktop e miniature cliccabili.
 */
export function Gallery({ images, fallbackAlt }: { images: ImageRow[]; fallbackAlt: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const go = (i: number) => {
    const el = track.current
    if (!el) return
    const next = Math.max(0, Math.min(images.length - 1, i))
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
  }

  if (!images.length) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-sand text-sm text-muted">
        Fotografie in arrivo
      </div>
    )
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={track}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-xl bg-sand [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-roledescription="carosello"
          aria-label="Fotografie"
        >
          {images.map((img, i) => (
            <div key={img.id} className="w-full shrink-0 snap-center" aria-hidden={i !== index}>
              <img
                src={imageUrl(img.storage_path)}
                alt={img.alt || fallbackAlt}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Foto precedente"
              className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink shadow ring-1 ring-line transition-opacity hover:bg-paper disabled:opacity-0 sm:inline-flex">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === images.length - 1} aria-label="Foto successiva"
              className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink shadow ring-1 ring-line transition-opacity hover:bg-paper disabled:opacity-0 sm:inline-flex">
              <ChevronRight className="h-5 w-5" />
            </button>
            <p className="absolute right-3 bottom-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-paper" aria-live="polite">
              {index + 1} / {images.length}
            </p>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Mostra foto ${i + 1}`}
              aria-current={i === index}
              className={`h-16 w-14 shrink-0 overflow-hidden rounded-md ring-2 transition ${i === index ? 'ring-ink' : 'ring-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={imageUrl(img.storage_path)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
