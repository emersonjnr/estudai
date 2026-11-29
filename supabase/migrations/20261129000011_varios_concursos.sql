-- 0011 — Estudar para mais de um concurso.
--   active     = está na lista de concursos da pessoa (conta no limite do plano)
--   is_current = o concurso aberto agora (Início, Meu Edital, Treinar, Simulado)
-- Limite: Essencial = 1; Essencial + IA+ = 3; período grátis = 3 (para experimentar).
-- O limite é conferido AQUI, no banco: chamar a API direto não fura.

alter table public.user_exams add column if not exists is_current boolean not null default false;
update public.user_exams set is_current = true where active and not is_current;
create index if not exists user_exams_current_idx on public.user_exams (user_id) where is_current;

create or replace function public.max_active_exams()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.subscriptions s
      where s.user_id = auth.uid() and s.plan = 'essencial_ia' and s.status <> 'PENDENTE'
        and s.paid_until + 3 >= (now() at time zone 'America/Sao_Paulo')::date
    ) then 3
    when exists (
      select 1 from public.subscriptions s
      where s.user_id = auth.uid() and s.status <> 'PENDENTE'
        and s.paid_until + 3 >= (now() at time zone 'America/Sao_Paulo')::date
    ) then 1
    when exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.trial_ends_at > now()) then 3
    else 1
  end;
$$;
grant execute on function public.max_active_exams() to authenticated;

-- Prepara a lista antes de criar um concurso novo: substitui o atual ou adiciona (se couber no plano).
create or replace function public.prepare_new_user_exam(p_keep_others boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'precisa estar logado'; end if;
  if p_keep_others then
    if (select count(*) from public.user_exams where user_id = auth.uid() and active) >= public.max_active_exams() then
      raise exception 'limite_editais';
    end if;
    update public.user_exams set is_current = false where user_id = auth.uid() and is_current;
  else
    update public.user_exams set active = false, is_current = false where user_id = auth.uid() and (active or is_current);
  end if;
end $$;

drop function if exists public.create_user_exam_from_catalog(uuid, date);
create function public.create_user_exam_from_catalog(p_exam_id uuid, p_exam_date date default null, p_keep_others boolean default false)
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

    insert into public.user_topics (user_id, user_part_id, topic_id, title, priority)
    select v_user, v_user_part, t.id, t.title, et.default_priority
    from public.exam_topics et join public.topics t on t.id = et.topic_id
    where et.exam_id = v_src and et.part_id = v_part.id;
  end loop;
  return v_user_exam;
end $$;

drop function if exists public.create_manual_user_exam(text, date);
create function public.create_manual_user_exam(p_title text, p_exam_date date default null, p_keep_others boolean default false)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare v_id uuid;
begin
  perform public.prepare_new_user_exam(p_keep_others);
  insert into public.user_exams (user_id, title, exam_date, active, is_current)
  values (auth.uid(), p_title, p_exam_date, true, true)
  returning id into v_id;
  return v_id;
end $$;

-- Abre outro concurso da lista (ou reativa um arquivado, se couber no plano).
create or replace function public.switch_user_exam(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare v_active boolean;
begin
  select active into v_active from public.user_exams where id = p_id and user_id = auth.uid();
  if not found then raise exception 'concurso não encontrado'; end if;
  if not v_active and (select count(*) from public.user_exams where user_id = auth.uid() and active) >= public.max_active_exams() then
    raise exception 'limite_editais';
  end if;
  update public.user_exams set is_current = (id = p_id), active = (active or id = p_id) where user_id = auth.uid();
end $$;

-- Tira da lista (fica no arquivo, com tudo salvo).
create or replace function public.archive_user_exam(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.user_exams set active = false, is_current = false where id = p_id and user_id = auth.uid();
  -- Se arquivou o atual, abre o mais recente que sobrou.
  if not exists (select 1 from public.user_exams where user_id = auth.uid() and is_current) then
    update public.user_exams set is_current = true
    where id = (select id from public.user_exams where user_id = auth.uid() and active order by created_at desc limit 1);
  end if;
end $$;

grant execute on function public.create_user_exam_from_catalog(uuid, date, boolean) to authenticated;
grant execute on function public.create_manual_user_exam(text, date, boolean) to authenticated;
grant execute on function public.switch_user_exam(uuid) to authenticated;
grant execute on function public.archive_user_exam(uuid) to authenticated;
revoke execute on function public.prepare_new_user_exam(boolean) from public;
grant execute on function public.prepare_new_user_exam(boolean) to authenticated;
