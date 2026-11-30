-- Provas anteriores com gabarito: questões reais organizadas, resposta oficial (gabarito) ou da IA (revisada antes de ir ao aluno).
-- source_* continuam fechadas para o aluno (o app lê com a chave do servidor e só entrega questões aprovadas, sem o gabarito).
alter table public.source_exams
  add column if not exists cargo text,
  add column if not exists acervo_name text,
  add column if not exists answers_status text check (answers_status in ('sem_gabarito', 'oficial', 'ia', 'misto'));

alter table public.source_questions
  add column if not exists answer_source text check (answer_source in ('gabarito', 'ia', 'revisao')),
  add column if not exists answer_confidence numeric(3,2),
  add column if not exists explanation text,
  add column if not exists area text,
  add column if not exists reviewed_at timestamptz;
create index if not exists source_questions_area_idx on public.source_questions (area, review_status);

-- Respostas do aluno nas provas anteriores (como question_attempts, mas para source_questions).
create table if not exists public.source_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_question_id uuid not null references public.source_questions(id) on delete cascade,
  chosen_index smallint not null,
  correct boolean not null,
  answered_at timestamptz not null default now()
);
alter table public.source_attempts enable row level security;
drop policy if exists "minhas tentativas" on public.source_attempts;
create policy "minhas tentativas" on public.source_attempts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert on public.source_attempts to authenticated;
grant usage on all sequences in schema public to authenticated;
create index if not exists source_attempts_user_idx on public.source_attempts (user_id, source_question_id);
