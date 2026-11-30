-- Materiais de referência (leis, resumos de autores, conteúdos) que alimentam a geração de questões.
-- Só o admin mexe (chave secreta no servidor); aluno não lê.
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 3 and 200),
  kind text not null check (kind in ('lei', 'autor', 'conteudo', 'outro')),
  topic_id uuid references public.topics(id) on delete set null,
  board_slug text,
  source_url text,
  source_file text unique,
  storage_path text,
  text text not null check (length(text) between 50 and 400000),
  status text not null default 'rascunho' check (status in ('rascunho', 'validado')),
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  validated_by uuid references auth.users(id) on delete set null,
  validated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.materials enable row level security;
revoke all on public.materials from anon, authenticated;
create index if not exists materials_topic_idx on public.materials (topic_id);
