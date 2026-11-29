-- 0010 — Simulados no formato da prova (questões aprovadas do banco, por parte e peso do edital).
-- O gabarito NÃO fica acessível ao aluno durante o simulado: os itens guardam só a resposta dele;
-- a correção é feita no servidor (chave secreta) ao entregar.

create table if not exists public.mock_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_exam_id uuid references public.user_exams(id) on delete set null,
  title text not null,
  status text not null default 'em_andamento' check (status in ('em_andamento', 'concluido')),
  duration_minutes int not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  min_score_pct numeric(5,2),
  result jsonb,                       -- {points, maxPoints, pct, passed, byPart[]} (src/domain/score.ts)
  shortfall int not null default 0,   -- questões que faltaram no banco para fechar o formato
  created_at timestamptz not null default now()
);
create index if not exists mock_exams_user_idx on public.mock_exams (user_id, created_at desc);

create table if not exists public.mock_exam_items (
  mock_exam_id uuid not null references public.mock_exams(id) on delete cascade,
  position int not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  part_name text not null,
  part_weight numeric(5,2) not null default 1,
  topic_title text,
  chosen_index smallint,
  correct boolean,                    -- preenchido só na entrega (servidor)
  primary key (mock_exam_id, position)
);

alter table public.mock_exams enable row level security;
alter table public.mock_exam_items enable row level security;
create policy "ver meus simulados" on public.mock_exams for select to authenticated using (user_id = (select auth.uid()));
create policy "ver meus itens" on public.mock_exam_items for select to authenticated using (user_id = (select auth.uid()));
-- Escrita só pelo servidor (cria, marca respostas e corrige com a chave secreta).
grant select on public.mock_exams, public.mock_exam_items to authenticated;
grant all on public.mock_exams, public.mock_exam_items to service_role;

-- Questões: o aluno NÃO lê correct_index/explanation diretamente (vazaria o gabarito do simulado).
-- A leitura de questões públicas passa a ser só pelo servidor.
revoke select on public.questions from authenticated;
grant select (id, owner_id, origin, board_id, topic_id, stem, options, question_style, status, created_at) on public.questions to authenticated;

-- Acesso cortesia: o admin libera um plano para alguém, sem cobrança, até uma data.
-- Fica em subscriptions com provider = 'CORTESIA' (a regra de acesso trata igual a uma assinatura paga).
alter table public.subscriptions add column if not exists note text;
alter table public.subscriptions add column if not exists granted_by uuid references auth.users(id);
