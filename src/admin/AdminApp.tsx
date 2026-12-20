import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ExternalLink, Eye, House, KeyRound, Loader2, LogOut, Package, Palette } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAdminSession } from '../lib/data'
import { ToastProvider, useToast } from './ui'
import { ProductEditor, ProductsList } from './ProductsAdmin'
import { ColorEditor, ColorsList } from './ColorsAdmin'
import { HomepageAdmin } from './HomepageAdmin'

const BASE = import.meta.env.BASE_URL

/**
 * Dashboard amministrativa (/admin).
 * La protezione reale è nel database (RLS): anche aggirando questa interfaccia,
 * chi non è in admin_users non può modificare nulla.
 */
export default function AdminApp() {
  const session = useAdminSession()
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    document.title = 'Dashboard — Tracolla per Chitarra'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => {
      meta.remove()
      data.subscription.unsubscribe()
    }
  }, [])

  return (
    <ToastProvider>
      <div className="min-h-screen bg-cream">
        {!isSupabaseConfigured ? (
          <Centered title="Supabase non configurato">
            Imposta VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (vedi README).
          </Centered>
        ) : session.loading ? (
          <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-bark" /></div>
        ) : recovery && session.email ? (
          <NewPassword onDone={() => setRecovery(false)} />
        ) : !session.email ? (
          <Login />
        ) : !session.isAdmin ? (
          <Centered title="Accesso non autorizzato">
            L’account {session.email} non è abilitato alla dashboard.
            <button type="button" className="btn btn-outline mt-6" onClick={() => supabase.auth.signOut()}>Esci</button>
          </Centered>
        ) : (
          <Dashboard email={session.email} />
        )}
      </div>
    </ToastProvider>
  )
}

function Centered({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="card w-full max-w-md text-center">
        <h1 className="text-2xl font-medium text-ink">{title}</h1>
        <div className="mt-3 flex flex-col items-center text-bark">{children}</div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setMessage({ kind: 'error', text: error.message === 'Invalid login credentials' ? 'Email o password non corretti.' : error.message })
  }

  const forgot = async () => {
    if (!email.trim()) return setMessage({ kind: 'error', text: 'Scrivi prima la tua email, poi premi «Password dimenticata».' })
    setBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${location.origin}${BASE}admin`,
    })
    setBusy(false)
    setMessage(error ? { kind: 'error', text: error.message } : { kind: 'ok', text: 'Se l’email è corretta riceverai un link per impostare una nuova password.' })
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={submit} className="card w-full max-w-sm">
        <p className="eyebrow">Area riservata</p>
        <h1 className="mt-2 text-3xl font-medium text-ink">Dashboard</h1>
        <div className="stitch my-5 w-14" aria-hidden="true" />
        <div className="space-y-4">
          <div>
            <label htmlFor="login-email" className="field-label">Email</label>
            <input id="login-email" type="email" autoComplete="username" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="login-password" className="field-label">Password</label>
            <input id="login-password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        </div>
        {message && (
          <p role={message.kind === 'error' ? 'alert' : 'status'} className={`mt-4 text-sm ${message.kind === 'error' ? 'text-terracotta' : 'text-bark'}`}>{message.text}</p>
        )}
        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Accedi
        </button>
        <button type="button" onClick={forgot} disabled={busy} className="mt-3 w-full text-center text-sm text-bark underline-offset-4 hover:underline">
          Password dimenticata
        </button>
        <a href={BASE} className="mt-6 block text-center text-sm text-muted hover:text-ink">← Torna al sito</a>
      </form>
    </div>
  )
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 10) return setError('Usa almeno 10 caratteri.')
    setBusy(true)
    const res = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (res.error) setError(res.error.message)
    else onDone()
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={submit} className="card w-full max-w-sm">
        <h1 className="text-2xl font-medium text-ink">Nuova password</h1>
        <label htmlFor="new-password" className="field-label mt-5">Scegli una nuova password</label>
        <input id="new-password" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="mt-3 text-sm text-terracotta">{error}</p>}
        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy}>Salva password</button>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------------------
const NAV = [
  { to: '/admin', label: 'Modelli', icon: Package, end: false },
  { to: '/admin/colori', label: 'Colori', icon: Palette, end: false },
  { to: '/admin/homepage', label: 'Homepage', icon: House, end: true },
]

function Dashboard({ email }: { email: string }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <div className="font-display text-lg text-ink">
            Tracolla <span className="italic text-bark">· dashboard</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <a href={`${BASE}?anteprima=1`} target="_blank" rel="noopener" className="btn btn-primary !px-4 !py-2">
              <Eye className="h-4 w-4" /> <span>Visualizza anteprima</span>
            </a>
            <a href={BASE} target="_blank" rel="noopener" className="icon-btn" aria-label="Apri il sito pubblico" title="Apri il sito pubblico">
              <ExternalLink className="h-4 w-4" />
            </a>
            <Link to="/admin/account" className="icon-btn" aria-label="Cambia password" title="Cambia password">
              <KeyRound className="h-4 w-4" />
            </Link>
            <button type="button" className="icon-btn" onClick={() => supabase.auth.signOut()} aria-label={`Esci (${email})`} title={`Esci (${email})`}>
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        <nav aria-label="Dashboard" className="mx-auto flex max-w-5xl gap-1 px-3 sm:px-6">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => {
                const active = to === '/admin' ? isActive && !location.pathname.match(/\/admin\/(colori|homepage)/) : isActive
                return `inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold ${active ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`
              }}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <Routes>
          <Route index element={<ProductsList />} />
          <Route path="modelli/:id" element={<ProductEditor />} />
          <Route path="colori" element={<ColorsList />} />
          <Route path="colori/:id" element={<ColorEditor />} />
          <Route path="homepage" element={<HomepageAdmin />} />
          <Route path="account" element={<ChangePassword email={email} />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </>
  )
}

// ---------------------------------------------------------------------------
function ChangePassword({ email }: { email: string }) {
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 10) return toast('error', 'Usa almeno 10 caratteri.')
    if (password !== confirm) return toast('error', 'Le due password non coincidono.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return toast('error', error.message)
    setPassword('')
    setConfirm('')
    toast('ok', 'Password aggiornata')
  }
  return (
    <form onSubmit={submit} className="card max-w-md space-y-4">
      <h1 className="text-2xl font-medium text-ink">Cambia password</h1>
      <p className="text-sm text-muted">Account: {email}</p>
      <div>
        <label htmlFor="pw1" className="field-label">Nuova password</label>
        <input id="pw1" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div>
        <label htmlFor="pw2" className="field-label">Ripeti la nuova password</label>
        <input id="pw2" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Salva password
      </button>
    </form>
  )
}
