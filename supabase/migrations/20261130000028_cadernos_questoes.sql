-- Cadernos de questões: um filtro salvo (origem, matéria, banca, ano…) com nome. O filtro é a query string da tela de filtros.
create table if not exists public.question_notebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  query text not null check (char_length(query) <= 2000),
  created_at timestamptz not null default now()
);
alter table public.question_notebooks enable row level security;
drop policy if exists "meus cadernos" on public.question_notebooks;
create policy "meus cadernos" on public.question_notebooks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.question_notebooks to authenticated;
create index if not exists question_notebooks_user_idx on public.question_notebooks (user_id, created_at desc);
