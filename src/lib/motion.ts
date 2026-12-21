import { useEffect, type CSSProperties } from 'react'

/**
 * Animazioni del sito pubblico, gestite in un unico punto:
 *  - [data-reveal]   l'elemento compare (dal basso, "left", "right", "zoom") quando entra nello schermo;
 *                    style="--d: 120ms" ne ritarda la comparsa, per gli effetti a cascata;
 *  - [data-parallax] l'elemento scorre un po' più lento della pagina (valore = intensità, es. 0.08).
 * Gli elementi aggiunti dopo (cambio pagina, dati caricati) vengono osservati da soli.
 * Con "riduci movimento" attivo si mantengono solo dissolvenze leggere e si
 * disattivano gli spostamenti, il parallax e il nastro continuo.
 */
export function useMotion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    if (!('IntersectionObserver' in window)) {
      root.classList.add('motion')
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible'))
      return () => root.classList.remove('motion')
    }
    root.classList.add('motion')

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    const parallax = new Set<HTMLElement>()
    const touchViewport = reduce || window.matchMedia('(max-width: 639px)').matches ||
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    const scan = (node: ParentNode) => {
      node.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el))
      node.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        if (!touchViewport) parallax.add(el)
      })
    }
    scan(document)

    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof HTMLElement && (n.matches('[data-reveal],[data-parallax]') ? scan(n.parentElement ?? n) : scan(n)))
      parallax.forEach((el) => !el.isConnected && parallax.delete(el))
    })
    mo.observe(document.body, { childList: true, subtree: true })

    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      parallax.forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > vh) return
        const k = Number(el.dataset.parallax) || 0.08
        const offset = (rect.top + rect.height / 2 - vh / 2) * -k
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
      })
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()

    return () => {
      io.disconnect()
      mo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
      root.classList.remove('motion')
    }
  }, [])
}

/** Ritardo a cascata per l'elemento i-esimo di una lista. */
export const stagger = (i: number, step = 90, max = 6) => ({ '--d': `${Math.min(i, max) * step}ms` }) as CSSProperties
