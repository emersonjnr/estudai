-- Trilhas gerais por carreira: "edital modelo" para estudar sem um concurso aberto (ex.: Professor PEB I enquanto não sai
-- edital na região). Montadas por scripts/trilhas/montar.mts com os assuntos que mais caem nos editais e provas da carreira.
alter table public.exams add column if not exists kind text not null default 'edital';
do $$ begin
  alter table public.exams add constraint exams_kind_check check (kind in ('edital', 'trilha'));
exception when duplicate_object then null; end $$;

-- Ordem dos assuntos no edital modelo (trilhas vêm da mais cobrada para a menos); editais antigos ficam sem (null).
alter table public.exam_topics add column if not exists sort int;

insert into public.organizations (slug, name, city, region)
values ('trilha-geral', 'Preparação geral', 'Qualquer cidade', null)
on conflict (slug) do nothing;

insert into public.positions (career_id, slug, name)
select c.id, p.slug, p.name
from public.careers c
join (values
  ('educacao', 'peb-ii', 'Professor de Educação Básica II (PEB II)'),
  ('bancaria', 'bancario-escriturario', 'Bancário – Escriturário / Agente comercial'),
  ('bancaria', 'bancario-ti', 'Bancário – Agente de Tecnologia (TI)')
) as p(career_slug, slug, name) on p.career_slug = c.slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- Progresso que acompanha o aluno: ao montar um edital, cada assunto que ele já estudou em outro edital (mesmo tópico do
-- catálogo) chega com o status, as revisões e o caderno. Os cards vêm junto quando o edital antigo saiu da lista
-- (substituído/arquivado); se ele continua estudando os dois, os cards ficam onde estão.
create or replace function public.carry_topic_progress(p_user_exam uuid)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  r record;
  n int := 0;
begin
  if v_user is null then raise exception 'precisa estar logado'; end if;
  for r in
    select nt.id as new_id, src.id as old_id, src.status, src.rev_24h, src.rev_7d, src.rev_30d, src.first_session_on,
           src.auto_cards_done, src.exam_active
    from public.user_topics nt
    join public.user_parts np on np.id = nt.user_part_id and np.user_exam_id = p_user_exam
    cross join lateral (
      select ot.*, ue.active as exam_active
      from public.user_topics ot
      join public.user_parts op on op.id = ot.user_part_id
      join public.user_exams ue on ue.id = op.user_exam_id
      where ot.user_id = v_user and ot.topic_id = nt.topic_id and ue.id <> p_user_exam
      order by case ot.status when 'dominado' then 4 when 'revisar' then 3 when 'estudando' then 2 else 1 end desc,
               ot.first_session_on desc nulls last, ot.created_at desc
      limit 1
    ) src
    where nt.topic_id is not null
  loop
    update public.user_topics
       set status = r.status, rev_24h = r.rev_24h, rev_7d = r.rev_7d, rev_30d = r.rev_30d, first_session_on = r.first_session_on
     where id = r.new_id;
    insert into public.notes (user_topic_id, user_id, html, updated_at)
    select r.new_id, v_user, o.html, o.updated_at from public.notes o where o.user_topic_id = r.old_id and o.html <> ''
    on conflict (user_topic_id) do nothing;
    if not r.exam_active then
      update public.cards set user_topic_id = r.new_id where user_topic_id = r.old_id;
      update public.user_topics set auto_cards_done = r.auto_cards_done where id = r.new_id;
    end if;
    if r.status <> 'nao' then n := n + 1; end if;
  end loop;
  return n;
end $$;
revoke execute on function public.carry_topic_progress(uuid) from public;
grant execute on function public.carry_topic_progress(uuid) to authenticated;

create or replace function public.create_user_exam_from_catalog(p_exam_id uuid, p_exam_date date default null, p_keep_others boolean default false)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_exam public.exams%rowtype;
  v_src uuid;
  v_user_exam uuid;
  v_part record;
  v_user_part uuid;
  v_colors text[] := array['blue', 'purple', 'green', 'orange', 'teal', 'pink'];
begin
  if v_user is null then raise exception 'precisa estar logado'; end if;
  select * into v_exam from public.exams where id = p_exam_id and published;
  if not found then raise exception 'edital não encontrado'; end if;
  v_src := case when exists (select 1 from public.exam_parts where exam_id = v_exam.id) then v_exam.id else v_exam.template_exam_id end;

  perform public.prepare_new_user_exam(p_keep_others);

  insert into public.user_exams (user_id, exam_id, title, exam_date, active, is_current)
  values (v_user, v_exam.id, v_exam.title, coalesce(p_exam_date, v_exam.exam_date), true, true)
  returning id into v_user_exam;

  for v_part in select * from public.exam_parts where exam_id = v_src order by sort loop
    insert into public.user_parts (user_id, user_exam_id, name, color, questions_count, weight, sort)
    values (v_user, v_user_exam, v_part.name, v_colors[1 + ((v_part.sort - 1) % 6)], v_part.questions_count, v_part.weight, v_part.sort)
    returning id into v_user_part;

    insert into public.user_topics (user_id, user_part_id, topic_id, title, priority, sort)
    select v_user, v_user_part, t.id, t.title, et.default_priority, et.sort
    from public.exam_topics et join public.topics t on t.id = et.topic_id
    where et.exam_id = v_src and et.part_id = v_part.id;
  end loop;

  perform public.carry_topic_progress(v_user_exam);
  return v_user_exam;
end $$;
grant execute on function public.create_user_exam_from_catalog(uuid, date, boolean) to authenticated;
