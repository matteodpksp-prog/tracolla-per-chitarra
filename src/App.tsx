import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from './pages/PublicLayout'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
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
          <Route path="modelli/:slug" element={<ProductPage />} />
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
