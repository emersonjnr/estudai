-- O aluno muda a ordem dos assuntos dentro de cada parte (a ordem das partes já existia em user_parts.sort)
-- e escolhe como a Jornada usa essa ordem: 'peso' (equilibra pelo peso da prova) ou 'minha' (uma parte de cada vez, na ordem dele).
alter table public.user_topics add column if not exists sort int;
create index if not exists user_topics_part_sort_idx on public.user_topics (user_part_id, sort);

alter table public.profiles
  add column if not exists plan_order text not null default 'peso' check (plan_order in ('peso', 'minha'));
grant update (plan_order) on public.profiles to authenticated;
