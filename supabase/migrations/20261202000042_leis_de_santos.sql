-- Leis de Santos em assuntos próprios (texto oficial em referencias/leis/santos-*.txt, scripts/referencias/leis-santos.mts):
-- Lei Orgânica, Estatuto dos Funcionários (Lei 4.623/84), Estatuto do Magistério (LC 752/2012) e Plano Municipal de
-- Educação (Lei 3.914/2021). No edital de Santos 79/2026 substituem o assunto único "Legislação de Santos" (quem já
-- montou o edital continua com o assunto antigo; vale para quem montar daqui em diante).
insert into public.topics (slug, title, kind, past_area, past_subtopics) values
  ('santos-lei-organica', 'Lei Orgânica do Município de Santos', 'lei', 'legislacao', '{"Lei orgânica e estatuto do servidor municipal"}'),
  ('santos-estatuto-servidores-lei-4623-84', 'Estatuto dos Funcionários Públicos Municipais de Santos – Lei 4.623/1984', 'lei', 'legislacao', '{"Lei orgânica e estatuto do servidor municipal"}'),
  ('santos-estatuto-magisterio-lc-752-2012', 'Estatuto do Magistério Público de Santos – LC 752/2012', 'lei', null, null),
  ('santos-plano-municipal-educacao-lei-3914-2021', 'Plano Municipal de Educação de Santos – Lei 3.914/2021', 'lei', null, null)
on conflict (slug) do update set title = excluded.title, kind = excluded.kind;

with ex as (select id from public.exams where slug = 'santos-2026-79-professor-adjunto-i'),
     part as (select p.id from public.exam_parts p join ex on p.exam_id = ex.id where p.name = 'Conhecimentos Gerais')
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select ex.id, part.id, t.id, v.pri::public.priority_level
from ex, part, (values
  ('santos-estatuto-magisterio-lc-752-2012', 'alta'),
  ('santos-lei-organica', 'media'),
  ('santos-estatuto-servidores-lei-4623-84', 'media'),
  ('santos-plano-municipal-educacao-lei-3914-2021', 'media')
) as v(slug, pri)
join public.topics t on t.slug = v.slug
on conflict (exam_id, topic_id) do nothing;

delete from public.exam_topics et
using public.exams e, public.topics t
where et.exam_id = e.id and et.topic_id = t.id
  and e.slug = 'santos-2026-79-professor-adjunto-i'
  and t.slug = 'legislacao-de-santos-lei-organica-lei-4-623-84-lc-752-2012-l';
