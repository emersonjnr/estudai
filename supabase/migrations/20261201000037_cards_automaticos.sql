-- Cards automáticos: 8 cards por assunto do catálogo (feitos da aula guiada, uma vez, para todos os alunos).
-- Entram no baralho do aluno quando ele estuda o assunto ou quando o assunto chega no plano do dia.
create table if not exists public.topic_cards (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  sort smallint not null default 0,
  question text not null,
  answer text not null,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists topic_cards_topic_idx on public.topic_cards (topic_id, sort);
alter table public.topic_cards enable row level security;
-- Sem políticas: só o servidor (chave secreta) lê e grava.

-- Card copiado do catálogo (o aluno pode apagar como qualquer outro).
alter table public.cards add column if not exists auto boolean not null default false;
-- Os cards automáticos deste assunto já entraram no baralho do aluno (não copia de novo, nem se ele apagar).
alter table public.user_topics add column if not exists auto_cards_done boolean not null default false;
