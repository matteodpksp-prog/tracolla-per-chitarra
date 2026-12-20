import { Mail } from 'lucide-react'
import { InstagramIcon } from '../ui/InstagramIcon'
import { useSite } from './SiteContext'

export function Footer() {
  const c = useSite().data.homepage.contact.content
  return (
    <footer className="bg-ink text-sand">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-xl text-paper">
            Tracolla <span className="italic">per chitarra</span>
          </p>
          <p className="mt-1 text-sm text-sand/70">
            Fatte a mano da {c.name} · {c.community}
          </p>
        </div>
        <div className="flex gap-3">
          <a href={`mailto:${c.email}`} className="icon-btn !h-11 !w-11 !text-sand ring-1 ring-sand/30 hover:!bg-sand/10" aria-label={`Scrivi a ${c.email}`}>
            <Mail className="h-5 w-5" />
          </a>
          <a href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer" className="icon-btn !h-11 !w-11 !text-sand ring-1 ring-sand/30 hover:!bg-sand/10" aria-label={`Instagram @${c.instagram}`}>
            <InstagramIcon />
          </a>
        </div>
      </div>
    </footer>
  )
}
