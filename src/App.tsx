import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './pages/PublicLayout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

// La dashboard è caricata solo da chi visita /admin: i visitatori non scaricano il suo codice.
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    // basename = percorso di pubblicazione su GitHub Pages (es. /tracolla-per-chitarra/)
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          {/* vecchi link alla pagina del modello: portano ai colori */}
          <Route path="modelli/*" element={<Navigate to={{ pathname: '/', hash: '#colori' }} replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
