-- Questões favoritas do aluno (tela Questões).
create table if not exists public.question_favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.question_favorites enable row level security;
drop policy if exists "minhas favoritas" on public.question_favorites;
create policy "minhas favoritas" on public.question_favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.question_favorites to authenticated;

create index if not exists question_attempts_user_idx on public.question_attempts (user_id, question_id);
