import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="eyebrow">Pagina non trovata</p>
      <h1 className="mt-3 text-4xl font-medium text-ink">Questa pagina non esiste</h1>
      <p className="mt-4 text-bark">Forse il modello è stato rinominato o non è più disponibile.</p>
      <Link to="/" className="btn btn-primary mt-8">Torna alla homepage</Link>
    </div>
  )
}
