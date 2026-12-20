-- =============================================================================
-- TRACOLLA PER CHITARRA — schema del database
-- Da eseguire una volta sola (Supabase → SQL Editor, oppure `supabase db push`).
--
-- Principi di sicurezza:
--   * Tutte le tabelle hanno Row Level Security attiva.
--   * I visitatori (ruolo anon) possono LEGGERE solo i contenuti pubblicati.
--   * Solo gli utenti presenti in public.admin_users possono scrivere.
--   * Nessuno può aggiungersi da solo ad admin_users: l'inserimento si fa
--     dal SQL Editor di Supabase (vedi README).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Amministratori
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- true se l'utente autenticato è un amministratore.
-- SECURITY DEFINER: legge admin_users senza dipendere dalle policy della tabella.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Un utente può solo verificare la propria riga (serve alla dashboard).
drop policy if exists "admin_users: lettura propria riga" on public.admin_users;
create policy "admin_users: lettura propria riga" on public.admin_users
  for select to authenticated using (user_id = auth.uid());
-- Nessuna policy di insert/update/delete: admin_users si modifica solo da SQL Editor.

-- -----------------------------------------------------------------------------
-- Aggiornamento automatico di updated_at
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Modelli (products)
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name              text not null check (length(trim(name)) > 0),
  short_description text not null default '',
  description       text not null default '',
  features          text[] not null default '{}',
  embroidery_notes  text not null default '',
  variants          text[] not null default '{}',
  is_visible        boolean not null default true,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Colori e fantasie (colors)
-- -----------------------------------------------------------------------------
create table if not exists public.colors (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name               text not null check (length(trim(name)) > 0),
  description        text not null default '',
  details            text not null default '',
  embroidery_details text not null default '',
  -- null = non mostrare la disponibilità
  availability       text check (availability in ('disponibile', 'su_richiesta', 'esaurito')),
  swatch             text check (swatch is null or swatch ~ '^#[0-9a-fA-F]{6}$'),
  is_visible         boolean not null default true,
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

drop trigger if exists colors_touch on public.colors;
create trigger colors_touch before update on public.colors
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Relazione molti-a-molti modelli <-> fantasie
-- -----------------------------------------------------------------------------
create table if not exists public.product_colors (
  product_id uuid not null references public.products (id) on delete cascade,
  color_id   uuid not null references public.colors (id) on delete cascade,
  primary key (product_id, color_id)
);
create index if not exists product_colors_color_idx on public.product_colors (color_id);

-- -----------------------------------------------------------------------------
-- Fotografie dei modelli e delle fantasie
-- storage_path: percorso nel bucket "images" (es. "products/<uuid>/foto.jpg")
--               oppure una foto inclusa nel sito (es. "photos/tracolla-2409.jpg").
-- -----------------------------------------------------------------------------
create table if not exists public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt          text not null default '',
  is_main      boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);
-- al massimo una foto principale per modello
create unique index if not exists product_images_one_main
  on public.product_images (product_id) where is_main;

create table if not exists public.color_images (
  id           uuid primary key default gen_random_uuid(),
  color_id     uuid not null references public.colors (id) on delete cascade,
  storage_path text not null,
  alt          text not null default '',
  is_main      boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists color_images_color_idx on public.color_images (color_id, sort_order);
create unique index if not exists color_images_one_main
  on public.color_images (color_id) where is_main;

-- -----------------------------------------------------------------------------
-- Contenuti della homepage: una riga per sezione, contenuto in JSON
-- (hero, annuncio, idea, lavorazione, modelli, colori, tecnica, chi-sono, contatti)
-- -----------------------------------------------------------------------------
create table if not exists public.homepage_content (
  section    text primary key,
  content    jsonb not null default '{}'::jsonb,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists homepage_touch on public.homepage_content;
create trigger homepage_touch before update on public.homepage_content
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.products         enable row level security;
alter table public.colors           enable row level security;
alter table public.product_colors   enable row level security;
alter table public.product_images   enable row level security;
alter table public.color_images     enable row level security;
alter table public.homepage_content enable row level security;

-- Lettura pubblica: solo contenuti visibili (l'admin vede tutto, per l'anteprima).
drop policy if exists "products: lettura" on public.products;
create policy "products: lettura" on public.products
  for select to anon, authenticated using (is_visible or public.is_admin());

drop policy if exists "colors: lettura" on public.colors;
create policy "colors: lettura" on public.colors
  for select to anon, authenticated using (is_visible or public.is_admin());

drop policy if exists "product_colors: lettura" on public.product_colors;
create policy "product_colors: lettura" on public.product_colors
  for select to anon, authenticated using (
    public.is_admin() or (
      exists (select 1 from public.products p where p.id = product_id and p.is_visible)
      and exists (select 1 from public.colors c where c.id = color_id and c.is_visible)
    )
  );

drop policy if exists "product_images: lettura" on public.product_images;
create policy "product_images: lettura" on public.product_images
  for select to anon, authenticated using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.is_visible)
  );

drop policy if exists "color_images: lettura" on public.color_images;
create policy "color_images: lettura" on public.color_images
  for select to anon, authenticated using (
    public.is_admin()
    or exists (select 1 from public.colors c where c.id = color_id and c.is_visible)
  );

-- Le sezioni nascoste restano leggibili: il sito le salta, l'anteprima le mostra.
-- Non contengono dati riservati (sono testi della homepage).
drop policy if exists "homepage_content: lettura" on public.homepage_content;
create policy "homepage_content: lettura" on public.homepage_content
  for select to anon, authenticated using (true);

-- Scrittura: solo amministratori.
do $$
declare t text;
begin
  foreach t in array array['products','colors','product_colors','product_images','color_images','homepage_content']
  loop
    execute format('drop policy if exists "%1$s: scrittura admin" on public.%1$I', t);
    execute format(
      'create policy "%1$s: scrittura admin" on public.%1$I for all to authenticated
         using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Storage: bucket pubblico in lettura, scrittura solo admin
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "images: upload admin" on storage.objects;
create policy "images: upload admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'images' and public.is_admin());

drop policy if exists "images: modifica admin" on storage.objects;
create policy "images: modifica admin" on storage.objects
  for update to authenticated using (bucket_id = 'images' and public.is_admin())
  with check (bucket_id = 'images' and public.is_admin());

drop policy if exists "images: cancellazione admin" on storage.objects;
create policy "images: cancellazione admin" on storage.objects
  for delete to authenticated using (bucket_id = 'images' and public.is_admin());

-- La lettura dei file avviene tramite URL pubblico del bucket. La policy di select
-- è riservata all'admin (serve all'API di cancellazione): i visitatori non possono
-- elencare i file.
drop policy if exists "images: lettura admin" on storage.objects;
create policy "images: lettura admin" on storage.objects
  for select to authenticated using (bucket_id = 'images' and public.is_admin());
