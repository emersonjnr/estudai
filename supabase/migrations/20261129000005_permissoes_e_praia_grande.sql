-- 0005 — (1) Permissões explícitas da API. Projetos novos do Supabase não liberam mais
--        automaticamente as tabelas criadas por SQL para a API ("permission denied for table").
--        A RLS continua valendo: GRANT diz QUAIS tabelas a API alcança; a RLS diz QUAIS LINHAS.
--        (2) Estrutura provisória por modelo + Praia Grande 003/2026 (inscrições abertas).

grant usage on schema public to anon, authenticated, service_role;

-- service_role (servidor/jobs): tudo
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- authenticated: catálogo só leitura
grant select on public.careers, public.positions, public.organizations, public.exam_boards, public.exams,
  public.exam_parts, public.topics, public.exam_topics, public.bibliography, public.legal_texts to authenticated;

-- authenticated: dados do aluno (RLS restringe às linhas dele)
grant select, insert, update, delete on public.profiles, public.user_exams, public.user_parts, public.user_topics,
  public.notes, public.cards, public.card_reviews, public.questions, public.question_attempts, public.study_sessions,
  public.study_plans, public.plan_days, public.uploads, public.reports to authenticated;
grant select on public.ai_usage to authenticated;
grant usage on all sequences in schema public to authenticated;

-- base regional (source_*): nada para anon/authenticated
revoke all on public.source_exams, public.source_questions from anon, authenticated;

-- ---------------------------------------------------------------------
-- Estrutura provisória: edital ainda não conferido usa as partes/assuntos de um modelo.
alter table public.exams add column if not exists structure_status text not null default 'confirmada'
  check (structure_status in ('confirmada', 'provisoria'));
alter table public.exams add column if not exists template_exam_id uuid references public.exams(id);
alter table public.exams add column if not exists note text;

insert into public.organizations (slug, name, city, region)
values ('prefeitura-praia-grande', 'Prefeitura de Praia Grande', 'Praia Grande', 'baixada_santista')
on conflict (slug) do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation,
  registration_start, registration_end, vacancies, salary_cents, official_url, options_count, published,
  structure_status, template_exam_id, note)
select 'praia-grande-2026-003-professor-adjunto-i', o.id, b.id, p.id, '003/2026', 'Praia Grande 003/2026 – Professor Adjunto I',
  'inscricoes_abertas', date '2026-11-12', date '2026-12-10', 23, 497464,
  'https://www.ibamsp-concursos.org.br/', 4, true, 'provisoria', t.id,
  'Data da prova sai no edital de convocação, previsto para 15/01/2027. 23 vagas no total (Adjunto I e Professor III). Estrutura da prova provisória, baseada no modelo IBAM de Santos: confira no edital.'
from public.organizations o, public.exam_boards b, public.positions p, public.exams t
where o.slug = 'prefeitura-praia-grande' and b.slug = 'ibam' and p.slug = 'professor-adjunto-i'
  and t.slug = 'santos-2026-79-professor-adjunto-i'
on conflict (slug) do nothing;

-- Cria o "Meu Edital": se o edital não tem partes próprias, copia do modelo.
create or replace function public.create_user_exam_from_catalog(p_exam_id uuid, p_exam_date date default null)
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

  v_src := case
    when exists (select 1 from public.exam_parts where exam_id = v_exam.id) then v_exam.id
    else v_exam.template_exam_id
  end;

  update public.user_exams set active = false where user_id = v_user and active;

  insert into public.user_exams (user_id, exam_id, title, exam_date, active)
  values (v_user, v_exam.id, v_exam.title, coalesce(p_exam_date, v_exam.exam_date), true)
  returning id into v_user_exam;

  for v_part in select * from public.exam_parts where exam_id = v_src order by sort loop
    insert into public.user_parts (user_id, user_exam_id, name, color, questions_count, weight, sort)
    values (v_user, v_user_exam, v_part.name, v_colors[1 + ((v_part.sort - 1) % 6)], v_part.questions_count, v_part.weight, v_part.sort)
    returning id into v_user_part;

    insert into public.user_topics (user_id, user_part_id, topic_id, title, priority)
    select v_user, v_user_part, t.id, t.title, et.default_priority
    from public.exam_topics et
    join public.topics t on t.id = et.topic_id
    where et.exam_id = v_src and et.part_id = v_part.id;
  end loop;

  return v_user_exam;
end $$;

grant execute on function public.create_user_exam_from_catalog(uuid, date) to authenticated;
grant execute on function public.create_manual_user_exam(text, date) to authenticated;
