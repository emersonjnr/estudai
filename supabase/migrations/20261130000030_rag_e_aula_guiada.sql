-- RAG por busca de texto (português, sem custo): questões reais aprovadas parecidas com um assunto,
-- para servir de modelo de estilo na geração de questões e de "como já caiu" na aula guiada.
-- Só o servidor (chave secreta) chama: o aluno nunca lê source_* direto.
create or replace function public.similar_source_questions(
  p_query text,
  p_board text default null,
  p_area text default null,
  p_limit int default 5
)
returns table (id uuid, stem text, options jsonb, correct_index smallint, board text, year int, cargo text, area text, rank real)
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    -- Qualquer palavra do assunto conta (OU), e o ranking põe na frente as que têm mais palavras em comum.
    select nullif(replace(plainto_tsquery('portuguese', p_query)::text, '&', '|'), '')::tsquery as tsq
  )
  select s.id, s.stem, s.options, s.correct_index, b.name, e.year, e.cargo, s.area,
         ts_rank(s.search, q.tsq) as rank
  from q, public.source_questions s
  join public.source_exams e on e.id = s.source_exam_id
  left join public.exam_boards b on b.id = e.board_id
  where q.tsq is not null
    and s.search @@ q.tsq
    and s.review_status = 'aprovada'
    and not s.annulled
    and s.correct_index is not null
    and (p_area is null or s.area = p_area)
  order by (p_board is not null and (b.slug = p_board or b.name ilike p_board)) desc, rank desc, e.year desc
  limit least(greatest(p_limit, 1), 20);
$$;
revoke execute on function public.similar_source_questions(text, text, text, int) from public, anon, authenticated;
grant execute on function public.similar_source_questions(text, text, text, int) to service_role;

-- Aula guiada: aula em partes de um assunto do catálogo (feita uma vez, a partir do material de referência; serve a todos).
create table if not exists public.topic_lessons (
  topic_id uuid primary key references public.topics(id) on delete cascade,
  content jsonb not null,
  grounded boolean not null default false,
  material_id uuid references public.materials(id) on delete set null,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
alter table public.topic_lessons enable row level security;
-- Sem políticas: só o servidor (chave secreta) lê e grava.
