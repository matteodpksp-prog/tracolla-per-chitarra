# Tracolla per Chitarra

Sito vetrina e dashboard amministrativa privata per le tracolle per chitarra
realizzate a mano da Matteo (IV Com. Porcia).

- **Sito pubblico**: homepage a sezioni, galleria dei modelli con pagina di
  dettaglio, sezione «Scopri i colori» con schede delle fantasie, contatti.
- **Dashboard** (`/admin`): accesso con email e password; gestione di modelli,
  fantasie, fotografie e testi della homepage; anteprima dei contenuti nascosti.
- **Dati e foto** su Supabase: le modifiche dalla dashboard compaiono subito sul
  sito, senza bisogno di un nuovo deploy.
- **Pubblicazione** automatica su GitHub Pages tramite GitHub Actions.

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, Supabase, Lucide, React Router.

---

## Struttura

```
├── public/
│   ├── photos/          foto iniziali (ridimensionate dagli originali, non ritoccate)
│   ├── 404.html         gestione delle rotte su GitHub Pages
│   └── favicon.svg
├── src/
│   ├── lib/             client Supabase, tipi, accesso ai dati, gestione immagini
│   ├── components/ui/   componenti riutilizzabili (galleria, modale, foto…)
│   ├── components/site/ sezioni del sito pubblico
│   ├── pages/           homepage, pagina modello, 404
│   └── admin/           dashboard (caricata solo da chi apre /admin)
├── supabase/migrations/
│   ├── 0001_schema.sql  tabelle, relazioni, Row Level Security, Storage
│   └── 0002_seed.sql    contenuti iniziali
└── .github/workflows/deploy.yml
```

## Database

| Tabella            | Contenuto                                                  |
|--------------------|------------------------------------------------------------|
| `products`         | modelli (nome, descrizioni, caratteristiche, varianti, visibilità, ordine) |
| `colors`           | fantasie (nome, descrizione, dettagli, ricamo, disponibilità, visibilità) |
| `product_colors`   | relazione molti-a-molti modelli ↔ fantasie                 |
| `product_images`   | foto dei modelli (ordine, foto principale)                 |
| `color_images`     | foto delle fantasie                                        |
| `homepage_content` | testi, foto e visibilità di ogni sezione della homepage    |
| `admin_users`      | utenti abilitati alla dashboard                            |

Le foto caricate dalla dashboard vanno nel bucket `images` dello Storage di
Supabase (ridimensionate nel browser a max 2000 px, senza filtri).

### Sicurezza

- Row Level Security attiva su tutte le tabelle.
- I visitatori possono **solo leggere** i contenuti marcati come visibili.
- Scrittura, caricamento e cancellazione delle foto: **solo** gli utenti
  presenti in `admin_users` (funzione `is_admin()`).
- `admin_users` non è modificabile dall'app: si aggiorna solo dal SQL Editor.
- Nel frontend c'è solo la chiave pubblica (`anon`/`publishable`), pensata per
  stare nel browser. La `service_role` key non va **mai** messa nel progetto.
- La dashboard non è linkata dal sito ed è esclusa dai motori di ricerca, ma la
  protezione vera è nel database: senza essere admin non si modifica nulla.

---

## Configurazione (una volta sola)

### 1. Supabase

1. Crea un progetto su <https://supabase.com> (piano gratuito sufficiente).
2. **SQL Editor** → esegui `supabase/migrations/0001_schema.sql`, poi
   `supabase/migrations/0002_seed.sql`.
3. **Authentication → Sign In / Providers**: disattiva *Allow new users to sign up*
   (così nessuno può registrarsi da solo).
4. **Authentication → URL Configuration**:
   - *Site URL*: l'indirizzo del sito, es. `https://UTENTE.github.io/tracolla-per-chitarra/`
   - *Redirect URLs*: aggiungi `https://UTENTE.github.io/tracolla-per-chitarra/admin`
     e `http://localhost:5173/admin` (per il recupero password).
5. **Authentication → Users → Add user**: crea il tuo utente (email + password).
6. Rendilo amministratore dal **SQL Editor**:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'LA-TUA-EMAIL';
   ```
7. **Project Settings → API**: copia *Project URL* e *anon / publishable key*.

### 2. Sviluppo in locale

```bash
cp .env.example .env.local   # e inserisci URL e anon key
npm install
npm run dev                  # http://localhost:5173  (dashboard: /admin)
npm run build                # controllo tipi + build di produzione in dist/
```

### 3. GitHub e GitHub Pages

1. Carica il progetto nella repository `tracolla-per-chitarra`.
2. **Settings → Secrets and variables → Actions → Variables**: crea
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. **Settings → Pages → Source**: *GitHub Actions*.
4. Ogni push su `main` ricostruisce e pubblica il sito
   (`.github/workflows/deploy.yml`). Si può anche avviare a mano da *Actions*.

> **Repository privata + GitHub Pages**: con il piano **GitHub Free** Pages
> funziona solo per repository **pubbliche**. Per pubblicare da una repository
> privata serve **GitHub Pro** (o Team/Enterprise). Il sito pubblicato è comunque
> pubblico; resta privato solo il codice. In alternativa: repository pubblica
> (nel codice non ci sono segreti), oppure un altro hosting statico gratuito
> (Cloudflare Pages, Netlify) collegato alla repository privata.

---

## Uso della dashboard

Vai su `https://…/tracolla-per-chitarra/admin` e accedi.

- **Modelli**: crea, modifica, nascondi, riordina o elimina un modello. Dopo il
  primo salvataggio puoi caricare le foto (anche più di una alla volta),
  sceglierne la principale (★), riordinarle, sostituirle o eliminarle, e
  associare le fantasie disponibili.
- **Colori**: stessa logica per le fantasie, con disponibilità
  (disponibile / su richiesta / esaurito, oppure non mostrata) e modelli associati.
- **Homepage**: testi, immagine di copertina, foto delle sezioni, fasi della
  lavorazione, comunicazione in evidenza, contatti e visibilità di ogni sezione.
- **Visualizza anteprima**: apre il sito mostrando anche i contenuti nascosti,
  segnati con l'etichetta «Nascosto». I visitatori non li vedono.

Ogni salvataggio va direttamente nel database: le modifiche restano anche
cambiando dispositivo e sono subito visibili sul sito.

## Fotografie

Le foto in `public/photos` sono gli scatti originali ridimensionati a 1600 px
(e tre ritagli ravvicinati del gancetto), senza ritocchi a colori o dettagli.
Le sezioni senza una foto adatta (es. alcune fasi della lavorazione, la foto
personale in «Chi sono») sono predisposte: basta caricarla dalla dashboard.
