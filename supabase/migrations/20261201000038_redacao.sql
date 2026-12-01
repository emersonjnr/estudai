-- Redação / discursiva: temas no estilo da banca (catálogo, por concurso) e as redações do aluno com a correção da IA.
create table if not exists public.essay_themes (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  sort smallint not null default 0,
  title text not null,
  -- Enunciado completo como na prova (com texto motivador original, quando o tipo pede).
  statement text not null,
  tip text,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists essay_themes_exam_idx on public.essay_themes (exam_id, sort);
alter table public.essay_themes enable row level security;
create policy "leitura autenticada" on public.essay_themes for select to authenticated using (true);
grant select on public.essay_themes to authenticated;

create table if not exists public.essays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_exam_id uuid not null references public.user_exams(id) on delete cascade,
  theme_id uuid references public.essay_themes(id) on delete set null,
  theme_title text not null,
  body text not null,
  minutes smallint,
  score numeric(6, 2),
  max_score numeric(6, 2),
  feedback jsonb,
  created_at timestamptz not null default now()
);
create index if not exists essays_user_idx on public.essays (user_id, created_at desc);
alter table public.essays enable row level security;
create policy "dono" on public.essays for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.essays to authenticated;
