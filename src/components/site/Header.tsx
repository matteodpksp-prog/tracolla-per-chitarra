import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useSite } from './SiteContext'
import type { SectionKey } from '../../lib/types'

const LINKS: { id: string; label: string; section: SectionKey }[] = [
  { id: 'idea', label: 'L’idea', section: 'idea' },
  { id: 'lavorazione', label: 'Lavorazione', section: 'process' },
  { id: 'colori', label: 'Colori', section: 'colors' },
  { id: 'dettagli', label: 'Dettagli', section: 'technical' },
  { id: 'chi-sono', label: 'Chi sono', section: 'about' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { isVisibleSection } = useSite()
  const location = useLocation()
  useEffect(() => setOpen(false), [location])
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const links = LINKS.filter((l) => isVisibleSection(l.section))

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur transition-[background-color,box-shadow,border-color] duration-500 ${scrolled ? 'border-line/60 bg-cream/90 shadow-[0_8px_30px_-20px_rgb(51_36_26/0.45)]' : 'border-transparent bg-cream/60'}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="font-display text-lg font-semibold tracking-tight text-ink">
          Tracolla <span className="font-normal italic text-bark">per chitarra</span>
        </Link>
        <nav aria-label="Principale" className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <Link key={l.id} to={`/#${l.id}`} className="nav-link text-sm font-medium text-bark transition-colors hover:text-ink">
              {l.label}
            </Link>
          ))}
          <Link to="/#contatti" className="btn btn-primary !px-5 !py-2">
            Contatti
          </Link>
        </nav>
        <button
          type="button"
          className="icon-btn !h-11 !w-11 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Chiudi menu' : 'Apri menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Principale" className="menu-in max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line/60 bg-cream px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:hidden">
          <ul className="divide-y divide-line/50">
            {links.map((l, n) => (
              <li key={l.id} className="menu-item" style={{ animationDelay: `${n * 45}ms` }}>
                <Link to={`/#${l.id}`} className="block py-3.5 font-display text-xl text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/#contatti" className="btn btn-primary mt-4 w-full">
            Contatti
          </Link>
        </nav>
      )}
    </header>
  )
}
