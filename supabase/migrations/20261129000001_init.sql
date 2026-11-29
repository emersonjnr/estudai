-- =====================================================================
-- 0001 — Esquema inicial (Fase 1 + base regional de provas)
-- Convenções:
--   * Catálogo: leitura para usuários autenticados; escrita só service_role.
--   * Dados do aluno: RLS user_id = auth.uid().
--   * Base regional (source_*): SEM policies => só service_role acessa.
-- =====================================================================

create extension if not exists "pgcrypto";
create extension if not exists "unaccent";

-- ---------- Tipos ----------
create type topic_kind     as enum ('lei', 'autor_obra', 'documento', 'conteudo');
create type exam_situation as enum ('previsto', 'inscricoes_abertas', 'inscricoes_encerradas', 'prova_realizada', 'homologado', 'cancelado');
create type topic_status   as enum ('nao', 'estudando', 'revisar', 'dominado');
create type priority_level as enum ('alta', 'media', 'baixa');
create type card_type      as enum ('mc', 'flash');
create type question_origin as enum ('ia', 'aluno', 'licenciada');
create type review_status  as enum ('rascunho', 'em_revisao', 'aprovada', 'rejeitada');

-- =====================================================================
-- CATÁLOGO
-- =====================================================================
create table careers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  active boolean not null default false          -- lançamento: só 'educacao'
);

create table positions (                          -- cargos
  id uuid primary key default gen_random_uuid(),
  career_id uuid not null references careers(id),
  slug text unique not null,
  name text not null
);

create table organizations (                      -- órgãos (prefeituras)
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  city text not null,
  state char(2) not null default 'SP',
  region text                                     -- 'baixada_santista'
);

create table exam_boards (                        -- bancas
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  style_profile jsonb not null default '{}'::jsonb -- nº alternativas, tipos, pegadinhas, distribuição de letras
);

create table exams (                              -- concurso / edital
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  organization_id uuid not null references organizations(id),
  board_id uuid references exam_boards(id),
  position_id uuid not null references positions(id),
  edital_number text,
  title text not null,
  situation exam_situation not null default 'previsto',
  exam_date date,
  registration_start date,
  registration_end date,
  vacancies int,
  salary_cents int,
  official_url text,
  options_count smallint not null default 4,
  duration_minutes int,
  min_score_pct numeric(5,2),                     -- ex.: 50.00
  essay jsonb,                                    -- {lines:[20,25], criteria:{conteudo:20,...}, penalty_per_error:2, min:50}
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table exam_parts (                         -- estrutura da prova
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  name text not null,
  questions_count int not null,
  weight numeric(5,2) not null default 1,
  sort smallint not null default 0
);

create table topics (                             -- tópicos canônicos, compartilhados entre editais
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  kind topic_kind not null default 'conteudo',
  description text
);

create table exam_topics (
  exam_id uuid not null references exams(id) on delete cascade,
  part_id uuid not null references exam_parts(id) on delete cascade,
  topic_id uuid not null references topics(id),
  default_priority priority_level not null default 'media',
  incidence numeric(6,4),                         -- calculada a partir da base regional
  primary key (exam_id, topic_id)
);

create table bibliography (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references topics(id),
  author text not null,
  work text not null,
  publisher text,
  year int
);

create table legal_texts (                        -- texto oficial de referência (grounding)
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id),
  title text not null,
  version_label text not null,                    -- ex.: 'redação de 2024'
  source_url text,
  body text not null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- BASE REGIONAL DE PROVAS (uso interno; sem acesso de aluno)
-- =====================================================================
create table source_exams (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id),
  board_id uuid references exam_boards(id),
  position_id uuid references positions(id),
  exam_id uuid references exams(id),              -- se o edital estiver no catálogo
  year int not null,
  title text not null,
  booklet_version text,                           -- IBAM: gabarito por versão de caderno
  source_url text not null,
  answer_key_url text,
  storage_path text,                              -- bucket privado 'corpus'
  sha256 text unique,
  license_note text not null default 'uso interno — não redistribuir',
  extraction_status text not null default 'pendente', -- pendente | extraida | revisada | erro
  created_at timestamptz not null default now()
);

create table source_questions (
  id uuid primary key default gen_random_uuid(),
  source_exam_id uuid not null references source_exams(id) on delete cascade,
  number int not null,
  part_name text,
  stem text not null,
  options jsonb not null,                         -- ["...", "...", ...]
  correct_index smallint,                         -- null se gabarito anulado/desconhecido
  annulled boolean not null default false,
  question_style text,                            -- 'proposicoes', 'incorreta', 'situacao_sala', 'lacuna_lei', 'direta'
  topic_id uuid references topics(id),
  extraction_confidence numeric(3,2),
  review_status review_status not null default 'rascunho',
  search tsvector generated always as (
    to_tsvector('portuguese', coalesce(stem, '') || ' ' || coalesce(options::text, ''))
  ) stored,
  unique (source_exam_id, number)
);
create index source_questions_search_idx on source_questions using gin (search);
create index source_questions_topic_idx on source_questions (topic_id);

-- =====================================================================
-- DADOS DO ALUNO
-- =====================================================================
create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  city text,
  position_id uuid references positions(id),
  hours_per_day numeric(3,1),
  study_weekdays smallint[] default '{1,2,3,4,5}',
  consent_terms_at timestamptz,
  created_at timestamptz not null default now()
);

create table user_exams (                         -- "Meu Edital"
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  exam_id uuid references exams(id),              -- null = edital montado à mão
  title text not null,
  exam_date date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table user_parts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_exam_id uuid not null references user_exams(id) on delete cascade,
  name text not null,
  color text not null default 'blue',
  questions_count int,
  weight numeric(5,2),
  sort smallint not null default 0
);

create table user_topics (                        -- "assunto" do protótipo
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_part_id uuid not null references user_parts(id) on delete cascade,
  topic_id uuid references topics(id),            -- liga ao canônico => progresso vale entre editais
  title text not null,
  priority priority_level,
  status topic_status not null default 'nao',
  rev_24h boolean not null default false,
  rev_7d boolean not null default false,
  rev_30d boolean not null default false,
  first_session_on date,
  created_at timestamptz not null default now()
);

create table notes (                              -- caderno (HTML sanitizado no servidor)
  user_topic_id uuid primary key references user_topics(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  html text not null default '',
  updated_at timestamptz not null default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_topic_id uuid not null references user_topics(id) on delete cascade,
  type card_type not null,
  question text not null,
  answer text,                                    -- flash
  options jsonb,                                  -- mc
  correct_index smallint,                         -- mc
  explanation text,
  -- estado FSRS: objeto da ts-fsrs serializado (ver src/domain/srs.ts); 'due' duplicado para indexar
  srs jsonb,                                      -- null = card novo, ainda não revisado
  due timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index cards_due_idx on cards (user_id, due);

create table card_reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id uuid not null references cards(id) on delete cascade,
  grade text not null check (grade in ('errei', 'quase', 'acertei')),
  reviewed_at timestamptz not null default now(),
  typed_answer text
);

create table questions (                          -- banco de questões da plataforma + do aluno
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade, -- null = pública da plataforma
  origin question_origin not null,
  board_id uuid references exam_boards(id),
  topic_id uuid references topics(id),
  stem text not null,
  options jsonb not null,
  correct_index smallint not null,
  explanation text,
  question_style text,
  confidence numeric(3,2),
  status review_status not null default 'rascunho',
  prompt_version text,
  created_at timestamptz not null default now()
);
create index questions_pool_idx on questions (board_id, topic_id, status);

create table question_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  study_session_id uuid,
  chosen_index smallint,
  correct boolean not null,
  answered_at timestamptz not null default now()
);

create table study_sessions (                     -- Método Reverso
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_topic_id uuid references user_topics(id) on delete set null,
  day date not null default current_date,
  steps_done boolean[] not null default '{false,false,false}',
  questions_count int not null default 0,
  correct_count int not null default 0,
  minutes int,
  created_at timestamptz not null default now()
);

create table study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_exam_id uuid not null references user_exams(id) on delete cascade,
  generated_at timestamptz not null default now()
);

create table plan_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_id uuid not null references study_plans(id) on delete cascade,
  day date not null,
  title text not null,
  details text,
  done boolean not null default false
);

create table uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,                             -- 'prova', 'gabarito', 'caderno', 'redacao'
  storage_path text not null,
  mime text,
  created_at timestamptz not null default now()
);

create table ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  task text not null,
  model text not null,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cache_read_tokens int not null default 0,
  created_at timestamptz not null default now()
);

create table reports (                            -- "reportar erro"
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  card_id uuid references cards(id) on delete cascade,
  message text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- RLS
-- =====================================================================
-- Catálogo: autenticado lê; ninguém escreve via API (só service_role, que ignora RLS)
do $$
declare t text;
begin
  foreach t in array array['careers','positions','organizations','exam_boards','exam_parts','topics','exam_topics','bibliography','legal_texts']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "leitura autenticada" on %I for select to authenticated using (true)', t);
  end loop;
end $$;

alter table exams enable row level security;
create policy "leitura de editais publicados" on exams for select to authenticated using (published);

-- Base regional: RLS ligada e SEM policy => bloqueada para anon/authenticated
alter table source_exams enable row level security;
alter table source_questions enable row level security;

-- Dados do aluno: dono faz tudo
do $$
declare t text;
begin
  foreach t in array array['user_exams','user_parts','user_topics','notes','cards','card_reviews','question_attempts','study_sessions','study_plans','plan_days','uploads','reports']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "dono" on %I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

alter table profiles enable row level security;
create policy "dono" on profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Questões: públicas aprovadas + as próprias do aluno
alter table questions enable row level security;
create policy "ver aprovadas ou minhas" on questions for select to authenticated
  using ((owner_id is null and status = 'aprovada') or owner_id = (select auth.uid()));
create policy "inserir minhas" on questions for insert to authenticated
  with check (owner_id = (select auth.uid()) and origin = 'aluno');
create policy "alterar minhas" on questions for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "apagar minhas" on questions for delete to authenticated
  using (owner_id = (select auth.uid()));

-- ai_usage: aluno só lê o próprio consumo; escrita só servidor
alter table ai_usage enable row level security;
create policy "ver meu consumo" on ai_usage for select to authenticated using (user_id = (select auth.uid()));

-- Perfil criado automaticamente no cadastro
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- STORAGE: buckets privados
-- =====================================================================
insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('corpus', 'corpus', false) on conflict do nothing;

-- uploads/<user_id>/... — cada aluno só mexe na própria pasta
create policy "uploads do dono" on storage.objects for all to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- 'corpus' sem policy => só service_role
