-- 0013 — Radar de editais: fontes, itens detectados, documentos oficiais e avisos para alunos.
-- Uso das fontes: detecção + link + dados administrativos do edital (uso de referência). Nada é usado para treinar IA.

create table if not exists public.radar_sources (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kind text not null,                       -- 'ibam' (lista + página de cada concurso)
  config jsonb not null default '{}'::jsonb, -- urls das listas etc.
  active boolean not null default true,
  last_run_at timestamptz,
  last_error text
);

create table if not exists public.radar_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.radar_sources(id) on delete cascade,
  external_id text not null,                -- ex.: id do concurso no site da banca
  url text not null,
  title text not null,
  category text,                            -- Concurso Público, Processo Seletivo...
  situation text,
  registration_start date,
  registration_end date,
  vacancies int,
  cargos jsonb not null default '[]'::jsonb,
  region_match boolean not null default false,  -- é da Baixada Santista?
  teacher_match boolean not null default false, -- tem cargo de professor?
  status text not null default 'novo' check (status in ('novo', 'ignorado', 'cadastrado')),
  exam_id uuid references public.exams(id) on delete set null,
  content_hash text,                        -- muda quando título/situação/datas/cargos mudam
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  changed_at timestamptz,
  unique (source_id, external_id)
);

create table if not exists public.exam_documents (
  id uuid primary key default gen_random_uuid(),
  radar_item_id uuid references public.radar_items(id) on delete cascade,
  exam_id uuid references public.exams(id) on delete cascade,
  label text not null,                      -- "01- Edital de Abertura", "2- RETIFICAÇÃO..."
  kind text not null default 'outro' check (kind in ('edital', 'retificacao', 'gabarito', 'resultado', 'convocacao', 'outro')),
  url text not null unique,
  first_seen_at timestamptz not null default now(),
  notified_at timestamptz                   -- avisamos os alunos deste concurso
);
create index if not exists exam_documents_exam_idx on public.exam_documents (exam_id, first_seen_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  link text,
  dedupe_key text,                          -- evita avisar 2x a mesma coisa
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, dedupe_key)
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- RLS
alter table public.radar_sources enable row level security;
alter table public.radar_items enable row level security;
alter table public.exam_documents enable row level security;
alter table public.notifications enable row level security;

-- Documentos oficiais de concursos do catálogo: qualquer aluno logado vê (são públicos).
create policy "documentos de concursos publicados" on public.exam_documents for select to authenticated
  using (exam_id is not null and exists (select 1 from public.exams e where e.id = exam_id and e.published));
create policy "meus avisos" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "marcar meus avisos como lidos" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.exam_documents, public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant all on public.radar_sources, public.radar_items, public.exam_documents, public.notifications to service_role;

-- Fonte inicial: IBAM (a banca da maioria dos concursos da Baixada).
insert into public.radar_sources (slug, name, kind, config) values
  ('ibam', 'IBAM Concursos', 'ibam', '{"base":"https://www.ibamsp-concursos.org.br","lists":["/index/abertos/","/index/1/"]}'::jsonb)
on conflict (slug) do nothing;
