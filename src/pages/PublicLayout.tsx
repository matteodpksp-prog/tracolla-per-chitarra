import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { SiteProvider } from '../components/site/SiteContext'
import { Header } from '../components/site/Header'
import { Footer } from '../components/site/Footer'
import { useMotion } from '../lib/motion'

/** Gestisce lo scroll: in cima a ogni nuova pagina, oppure alla sezione indicata da #ancora. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, key])
  return null
}

function Motion() {
  useMotion()
  return null
}

export default function PublicLayout() {
  return (
    <SiteProvider>
      {(status, error) => {
        if (status === 'loading')
          return (
            <div className="flex min-h-screen items-center justify-center" role="status">
              <Loader2 className="h-8 w-8 animate-spin text-bark" aria-hidden="true" />
              <span className="sr-only">Caricamento…</span>
            </div>
          )
        if (status === 'error')
          return (
            <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
              <h1 className="text-3xl text-ink">Tracolla per chitarra</h1>
              <p className="mt-4 text-bark">Il sito non riesce a caricare i contenuti in questo momento. Riprova tra poco.</p>
              <p className="mt-2 text-xs text-muted">{error}</p>
              <button type="button" onClick={() => location.reload()} className="btn btn-primary mt-6">Riprova</button>
            </div>
          )
        return (
          <>
            <ScrollManager />
            <Motion />
            <a href="#contenuto" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-paper focus:px-4 focus:py-2">
              Vai al contenuto
            </a>
            <Header />
            <main id="contenuto">
              <Outlet />
            </main>
            <Footer />
          </>
        )
      }}
    </SiteProvider>
  )
}
