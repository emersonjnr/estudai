-- "Primeiro contato": teoria rápida de um assunto antes das questões (Método Reverso híbrido).
-- Feito uma vez por assunto do catálogo e reaproveitado por todos os alunos. Só o servidor lê/escreve.
create table if not exists public.topic_primers (
  topic_id uuid primary key references public.topics(id) on delete cascade,
  content jsonb not null,
  grounded boolean not null,            -- true: escrito a partir de um material de referência
  material_id uuid references public.materials(id) on delete set null,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
alter table public.topic_primers enable row level security;
revoke all on public.topic_primers from anon, authenticated;
