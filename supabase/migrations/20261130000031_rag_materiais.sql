-- RAG nos materiais de referência: um texto (ex.: "Banco de dados relacional") cobre vários assuntos do edital,
-- mas só está ligado a um. A aula guiada busca o material mais parecido com o assunto quando não há um ligado.
create or replace function public.best_materials(p_query text, p_limit int default 2)
returns table (id uuid, title text, status text, rank real)
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (select nullif(replace(plainto_tsquery('portuguese', p_query)::text, '&', '|'), '')::tsquery as tsq)
  select m.id, m.title, m.status,
         -- O título pesa mais que o corpo do texto.
         ts_rank(setweight(to_tsvector('portuguese', m.title), 'A') || setweight(to_tsvector('portuguese', left(m.text, 60000)), 'D'), q.tsq) as rank
  from q, public.materials m
  where q.tsq is not null
    and (to_tsvector('portuguese', m.title) || to_tsvector('portuguese', left(m.text, 60000))) @@ q.tsq
  order by rank desc
  limit least(greatest(p_limit, 1), 5);
$$;
revoke execute on function public.best_materials(text, int) from public, anon, authenticated;
grant execute on function public.best_materials(text, int) to service_role;
