-- O mesmo assunto cadastrado em editais diferentes (ex.: "ECA 8.069/90" em Santos e "ECA – Lei 8.069/1990 (...)" em
-- Praia Grande). Preenchido por scripts/trilhas/montar.mts. A troca de edital leva o progresso também entre equivalentes.
create table if not exists public.topic_aliases (
  topic_id uuid primary key references public.topics(id) on delete cascade,
  same_as uuid not null references public.topics(id) on delete cascade,
  check (topic_id <> same_as)
);
alter table public.topic_aliases enable row level security;
drop policy if exists "leitura autenticada" on public.topic_aliases;
create policy "leitura autenticada" on public.topic_aliases for select to authenticated using (true);
grant select on public.topic_aliases to authenticated;

create or replace function public.topic_canonical(p_topic uuid)
returns uuid
language sql
stable
security invoker
set search_path = ''
as $$ select coalesce((select a.same_as from public.topic_aliases a where a.topic_id = p_topic), p_topic) $$;
grant execute on function public.topic_canonical(uuid) to authenticated;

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
      where ot.user_id = v_user and ue.id <> p_user_exam and ot.topic_id is not null
        and public.topic_canonical(ot.topic_id) = public.topic_canonical(nt.topic_id)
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
