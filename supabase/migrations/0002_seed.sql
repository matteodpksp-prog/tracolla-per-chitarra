-- =============================================================================
-- Contenuti iniziali. Si basano SOLO sulle fotografie reali fornite da Matteo.
-- I nomi delle fantasie e del modello sono provvisori e descrittivi:
-- si possono cambiare in qualsiasi momento dalla dashboard.
-- Le foto iniziali sono incluse nel sito (cartella public/photos);
-- quelle caricate dalla dashboard finiscono nello Storage di Supabase.
-- =============================================================================

insert into public.homepage_content (section, is_visible, content) values
('hero', true, jsonb_build_object(
  'eyebrow', 'Fatte a mano · IV Com. Porcia',
  'title', 'Tracolla per chitarra',
  'subtitle', 'Realizzate interamente a mano.',
  'description', 'Tracolle artigianali per chitarra, progettate e realizzate personalmente, dalla cucitura alla stampa 3D dei componenti.',
  'cta_label', 'Scopri i modelli',
  'image', 'photos/tracolla-2428.jpg'
)),
('announcement', false, jsonb_build_object(
  'text', '',
  'link_label', '',
  'link_url', ''
)),
('idea', true, jsonb_build_object(
  'title', 'La nostra idea',
  'body', E'Ogni tracolla nasce da zero. Scelgo i tessuti e i ricami, disegno la forma, cucio e assemblo ogni parte.\n\nAnche i piccoli componenti, i gancetti e gli elementi di collegamento, li progetto personalmente e li realizzo con la stampa 3D.\n\nNon sono prodotti industriali: sono oggetti fatti a mano, uno alla volta, con cura e passione.',
  'quote', 'Un piccolo progetto artigianale nato dalla passione per la musica, che mi aiuta a realizzare un grande desiderio: partecipare alla GMG di Seoul 2027.',
  'images', jsonb_build_array('photos/tracolla-2409.jpg', 'photos/dettaglio-gancetto-2.jpg', 'photos/dettaglio-gancetto-3.jpg')
)),
('process', true, jsonb_build_object(
  'title', 'Come sono realizzate',
  'intro', 'Dal nastro al gancetto, ogni passaggio è fatto a mano, da me.',
  'steps', jsonb_build_array(
    jsonb_build_object('title', 'Scelta del tessuto e del ricamo', 'body', 'Tutto parte dal nastro: la fantasia, i colori e il ricamo danno carattere a ogni tracolla.', 'image', 'photos/tracolla-2408.jpg'),
    jsonb_build_object('title', 'Progettazione della tracolla', 'body', 'Definisco la forma, la lunghezza e i punti di aggancio prima di cominciare.', 'image', ''),
    jsonb_build_object('title', 'Cucitura e assemblaggio', 'body', 'Cucio e assemblo il nastro, le estremità e i passanti.', 'image', 'photos/dettaglio-gancetto-2.jpg'),
    jsonb_build_object('title', 'Progettazione dei componenti in 3D', 'body', 'Disegno al computer i gancetti e gli accessori di collegamento.', 'image', ''),
    jsonb_build_object('title', 'Stampa 3D dei gancetti e degli accessori', 'body', 'Stampo in 3D i componenti che ho progettato.', 'image', ''),
    jsonb_build_object('title', 'Assemblaggio e prodotto finito', 'body', 'Unisco tutte le parti: la tracolla è pronta per suonare.', 'image', 'photos/tracolla-2421.jpg')
  )
)),
('models', true, jsonb_build_object(
  'title', 'Scopri i modelli',
  'intro', 'Tocca un modello per vedere tutte le fotografie e i dettagli.'
)),
('colors', true, jsonb_build_object(
  'title', 'Scopri i colori',
  'intro', 'Tessuti, colori e ricami disponibili. Tocca una fantasia per vederla da vicino.'
)),
('technical', true, jsonb_build_object(
  'title', 'Dettagli tecnici',
  'body', E'I sistemi di aggancio e i piccoli componenti sono progettati da me e realizzati con la stampa 3D.\n\nIl gancetto, collegato alla tracolla con un cordino, si aggancia alla buca della chitarra.\n\nHai domande su come funziona l''aggancio? Scrivimi.',
  'images', jsonb_build_array('photos/dettaglio-gancetto-1.jpg', 'photos/dettaglio-gancetto-2.jpg', 'photos/dettaglio-gancetto-3.jpg')
)),
('about', true, jsonb_build_object(
  'title', 'Chi sono',
  'body', E'Sono Matteo, della IV Com. di Porcia.\n\nSono un cantore e chitarrista e, dalla passione per la musica, è nata l''idea di realizzare personalmente delle tracolle per chitarra.\n\nHo deciso di progettare e costruire ogni componente, dalle cuciture ai piccoli accessori stampati in 3D, dando vita a un progetto completamente artigianale.\n\nQuesto progetto è anche un piccolo passo verso un grande desiderio: partecipare alla GMG di Seoul 2027.',
  'image', ''
)),
('contact', true, jsonb_build_object(
  'title', 'Per info e ordinazioni',
  'intro', 'Scrivimi per informazioni, per vedere una fantasia dal vivo o per ordinare la tua tracolla.',
  'name', 'Matteo',
  'community', 'IV Com. Porcia',
  'email', 'matteo.dp.ksp@gmail.com',
  'instagram', 'tika_74_'
))
on conflict (section) do nothing;

-- Modello -------------------------------------------------------------------
insert into public.products (slug, name, short_description, description, features, embroidery_notes, variants, sort_order)
values (
  'tracolla-con-gancetto',
  'Tracolla con gancetto',
  'Nastro in tessuto, fibbia di regolazione e gancetto stampato in 3D.',
  E'La tracolla è cucita a mano su nastro in tessuto con fantasia. Una fibbia permette di regolarne la lunghezza; all''altra estremità un cordino collega il gancetto, progettato e stampato in 3D, che si aggancia alla buca della chitarra.',
  array['Nastro in tessuto con fantasia', 'Fibbia per regolare la lunghezza', 'Gancetto progettato e stampato in 3D', 'Cordino di collegamento', 'Estremità cucite a mano'],
  '',
  array['Gancetto grigio', 'Gancetto nero'],
  0
) on conflict (slug) do nothing;

-- Fantasie -------------------------------------------------------------------
insert into public.colors (slug, name, description, swatch, sort_order) values
  ('rombi-blu', 'Rombi blu', 'Motivo geometrico a rombi nei toni del blu, del viola e del bianco.', '#3f4a8a', 0),
  ('rombi-salvia', 'Rombi salvia', 'Motivo a rombi in verde salvia su fondo crema.', '#9aa58f', 1),
  ('multicolore', 'Multicolore', 'Fantasia tessuta dai colori vivaci: blu, rosso, giallo e arancio.', '#b8452c', 2)
on conflict (slug) do nothing;

-- Associazioni modello <-> fantasie -------------------------------------------
insert into public.product_colors (product_id, color_id)
select p.id, c.id from public.products p, public.colors c
where p.slug = 'tracolla-con-gancetto' and c.slug in ('rombi-blu', 'rombi-salvia', 'multicolore')
on conflict do nothing;

-- Fotografie -----------------------------------------------------------------
insert into public.product_images (product_id, storage_path, alt, is_main, sort_order)
select p.id, v.path, v.alt, v.main, v.ord
from public.products p,
(values
  ('photos/tracolla-2421.jpg', 'Tracolla rombi salvia montata su una chitarra classica', true, 0),
  ('photos/tracolla-2409.jpg', 'Le tre fantasie della tracolla affiancate', false, 1),
  ('photos/tracolla-2428.jpg', 'Tracolla rombi blu con il gancetto agganciato alla buca', false, 2),
  ('photos/tracolla-2438.jpg', 'Tracolla multicolore agganciata alla chitarra', false, 3),
  ('photos/dettaglio-gancetto-1.jpg', 'Dettaglio del gancetto stampato in 3D', false, 4)
) as v(path, alt, main, ord)
where p.slug = 'tracolla-con-gancetto'
  and not exists (select 1 from public.product_images i where i.product_id = p.id);

insert into public.color_images (color_id, storage_path, alt, is_main, sort_order)
select c.id, v.path, v.alt, v.main, v.ord
from public.colors c
join (values
  ('rombi-blu', 'photos/tracolla-2393.jpg', 'Tracolla rombi blu', true, 0),
  ('rombi-blu', 'photos/tracolla-2425.jpg', 'Tracolla rombi blu su chitarra', false, 1),
  ('rombi-blu', 'photos/tracolla-2428.jpg', 'Tracolla rombi blu agganciata alla buca', false, 2),
  ('rombi-blu', 'photos/tracolla-2394.jpg', 'Tracolla rombi blu distesa', false, 3),
  ('rombi-salvia', 'photos/tracolla-2410.jpg', 'Tracolla rombi salvia', true, 0),
  ('rombi-salvia', 'photos/tracolla-2421.jpg', 'Tracolla rombi salvia su chitarra', false, 1),
  ('rombi-salvia', 'photos/tracolla-2423.jpg', 'Tracolla rombi salvia agganciata alla buca', false, 2),
  ('multicolore', 'photos/tracolla-2401.jpg', 'Tracolla multicolore', true, 0),
  ('multicolore', 'photos/tracolla-2438.jpg', 'Tracolla multicolore agganciata alla buca', false, 1),
  ('multicolore', 'photos/tracolla-2430.jpg', 'Tracolla multicolore su chitarra', false, 2),
  ('multicolore', 'photos/tracolla-2400.jpg', 'Tracolla multicolore distesa', false, 3)
) as v(slug, path, alt, main, ord) on v.slug = c.slug
where not exists (select 1 from public.color_images i where i.color_id = c.id);
