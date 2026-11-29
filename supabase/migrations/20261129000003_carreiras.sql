-- 0003 — Carreiras do hub (mesmos slugs de src/content/careers.ts) e cargos de lançamento.
-- Liberar uma carreira: update careers set active = true where slug = '...';
alter table public.careers add column if not exists status text not null default 'em_breve'
  check (status in ('disponivel', 'em_desenvolvimento', 'em_breve'));
alter table public.careers add column if not exists sort smallint not null default 0;

insert into public.careers (slug, name, active, status, sort) values
  ('educacao',       'Professores',      true,  'disponivel',         1),
  ('bancaria',       'Bancários',        false, 'em_desenvolvimento', 2),
  ('saude',          'Saúde',            false, 'em_breve',           3),
  ('seguranca',      'Guarda Municipal', false, 'em_breve',           4),
  ('administrativa', 'Administrativo',   false, 'em_breve',           5),
  ('ti',             'Tecnologia',       false, 'em_breve',           6)
on conflict (slug) do update set name = excluded.name, status = excluded.status, sort = excluded.sort;

insert into public.positions (career_id, slug, name)
select c.id, p.slug, p.name
from public.careers c
join (values
  ('educacao', 'professor-adjunto-i', 'Professor Adjunto I'),
  ('educacao', 'peb-i', 'Professor de Educação Básica I (PEB I)'),
  ('educacao', 'professor-educacao-infantil-i', 'Professor de Educação Infantil I'),
  ('bancaria', 'bb-escriturario', 'Banco do Brasil – Escriturário (Agente Comercial)')
) as p(career_slug, slug, name) on p.career_slug = c.slug
on conflict (slug) do nothing;
