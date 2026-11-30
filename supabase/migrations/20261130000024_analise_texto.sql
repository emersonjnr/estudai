-- Texto de apoio separado do enunciado (para "Analisar o texto") e cache das análises (um texto analisado serve a todos).
alter table public.source_questions add column if not exists support_text text;

create table if not exists public.text_analyses (
  text_sha256 text primary key,
  analysis jsonb not null,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
alter table public.text_analyses enable row level security;
revoke all on public.text_analyses from anon, authenticated;
