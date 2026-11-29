-- 0006 — Banco de questões organizado por banca + mais concursos de professor.
--
-- Duas fontes de questões, as duas SEMPRE ligadas a uma banca:
--   * source_questions: questões REAIS de provas anteriores (uso interno: estilo, incidência, avaliação).
--     A banca vem de source_exams.board_id.
--   * questions: questões INÉDITAS geradas por IA (ou enviadas pelo aluno), com board_id obrigatório
--     para origem 'ia', rastreio de modelo/prompt/fonte e resultado das checagens.

-- ---------- questions: rastreabilidade ----------
alter table public.questions
  add column if not exists model text,
  add column if not exists source_ref jsonb,          -- {topico, trecho_da_fonte, legal_text_id?}
  add column if not exists checks jsonb,              -- resultado de src/ai/checks.ts
  add column if not exists content_hash text,         -- evita duplicatas
  add column if not exists position_id uuid references public.positions(id),
  add column if not exists reviewed_by uuid references auth.users(id),
  add column if not exists reviewed_at timestamptz;
create unique index if not exists questions_content_hash_idx on public.questions (content_hash) where content_hash is not null;
alter table public.questions drop constraint if exists questions_ia_tem_banca;
alter table public.questions add constraint questions_ia_tem_banca check (origin <> 'ia' or board_id is not null);

-- ---------- Visão: tamanho do banco por banca (painel admin) ----------
create or replace view public.question_bank_by_board
with (security_invoker = true) as
select
  b.slug as banca,
  b.name as banca_nome,
  (select count(*) from public.source_exams se where se.board_id = b.id) as provas_reais,
  (select count(*) from public.source_questions sq join public.source_exams se on se.id = sq.source_exam_id where se.board_id = b.id) as questoes_reais,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'aprovada') as ineditas_aprovadas,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'em_revisao') as ineditas_em_revisao,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'rejeitada') as ineditas_rejeitadas
from public.exam_boards b;
revoke all on public.question_bank_by_board from anon, authenticated;
grant select on public.question_bank_by_board to service_role;

-- ---------- Bancas ----------
insert into public.exam_boards (slug, name, style_profile) values
  ('fgv', 'FGV', '{"alternativas":5,"caracteristicas":["a confirmar com provas anteriores"]}'::jsonb),
  ('vunesp', 'VUNESP', '{"alternativas":5,"caracteristicas":["a confirmar com provas anteriores"]}'::jsonb),
  ('instituto-mais', 'Instituto Mais', '{"alternativas":4,"caracteristicas":["a confirmar com provas anteriores"]}'::jsonb),
  ('instituto-nosso-rumo', 'Instituto Nosso Rumo', '{"caracteristicas":["a confirmar com provas anteriores"]}'::jsonb),
  ('a-definir', 'Banca a definir', '{}'::jsonb)
on conflict (slug) do nothing;

-- ---------- Órgãos ----------
insert into public.organizations (slug, name, city, region) values
  ('seduc-sp', 'Secretaria da Educação do Estado de São Paulo', 'Estado de SP', 'estado_sp'),
  ('prefeitura-mongagua', 'Prefeitura de Mongaguá', 'Mongaguá', 'baixada_santista'),
  ('prefeitura-itanhaem', 'Prefeitura de Itanhaém', 'Itanhaém', 'baixada_santista'),
  ('prefeitura-guaruja', 'Prefeitura de Guarujá', 'Guarujá', 'baixada_santista'),
  ('prefeitura-sao-vicente', 'Prefeitura de São Vicente', 'São Vicente', 'baixada_santista'),
  ('prefeitura-cubatao', 'Prefeitura de Cubatão', 'Cubatão', 'baixada_santista')
on conflict (slug) do nothing;

-- ---------- Cargos ----------
insert into public.positions (career_id, slug, name)
select c.id, v.slug, v.name from public.careers c, (values
  ('pefm-seduc-sp', 'Professor de Ensino Fundamental e Médio (PEFM) – Estado de SP'),
  ('professor-educacao-basica-temporario', 'Professor de Educação Básica (temporário / processo seletivo)'),
  ('professor-educacao-basica', 'Professor de Educação Básica (municipal)')
) as v(slug, name)
where c.slug = 'educacao'
on conflict (slug) do nothing;

-- ---------- Concursos (dados de portais de notícias em 29/11/2026; confirmar nos editais) ----------
insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation,
  registration_start, registration_end, exam_date, vacancies, official_url, options_count, published, structure_status, note)
select v.slug, o.id, b.id, p.id, v.num, v.title, v.situation::public.exam_situation,
  v.rs::date, v.re::date, v.ed::date, v.vac, v.url, v.opts, true, 'provisoria', v.note
from (values
  ('seduc-sp-2026-01-pefm', 'seduc-sp', 'fgv', 'pefm-seduc-sp', '01/2026', 'SEDUC-SP 01/2026 – Professor (PEFM)',
   'inscricoes_abertas', '2026-11-26', '2027-02-15', null, 5000, 'https://conhecimento.fgv.br/concursos', 5,
   'Concurso estadual (vale para escolas da Baixada). Inscrições até 15/02/2027 (taxa R$ 64). Prova prevista para abril/2027. Fontes divergem em detalhes: confira no edital da FGV. Estrutura ainda não cadastrada: monte as partes ou aguarde.'),
  ('mongagua-2026-003-professor', 'prefeitura-mongagua', 'a-definir', 'professor-educacao-basica-temporario', '003/2026', 'Mongaguá 003/2026 – Professores (temporários)',
   'inscricoes_encerradas', '2026-11-10', '2026-11-19', '2026-12-12', 90, null, 4,
   'Para quem já se inscreveu: prova prevista para 12/12/2026. 90 vagas temporárias na rede municipal. Estrutura ainda não cadastrada.'),
  ('itanhaem-2026-03-educacao', 'prefeitura-itanhaem', 'instituto-nosso-rumo', 'professor-educacao-basica', '03/2026', 'Itanhaém 03/2026 – Educação',
   'prova_realizada', '2026-09-04', '2026-10-01', '2026-10-18', 106, null, 4,
   'Prova aplicada em 18/10/2026; homologação prevista para 21/01/2027. Bom para treinar com a prova anterior. Cargos da Educação: confira se inclui o seu.'),
  ('guaruja-2026-pss-professor', 'prefeitura-guaruja', 'ibam', 'professor-educacao-basica-temporario', 'PSS 01/2026', 'Guarujá PSS 01/2026 – Professor de Educação Básica',
   'prova_realizada', '2026-02-14', '2026-03-19', '2026-05-17', 19, 'https://www.ibamsp-concursos.org.br/', 4,
   'Processo seletivo (temporário), prova em 17/05/2026. Mesma banca do PEB I de Guarujá 2025.'),
  ('sao-vicente-2025-professor', 'prefeitura-sao-vicente', 'ibam', 'professor-educacao-basica', '2025', 'São Vicente 2025 – Professor Adjunto de Educação Básica',
   'prova_realizada', '2025-06-25', '2025-08-25', null, 58, 'https://www.ibamsp-concursos.org.br/', 4,
   'Concurso de 2025 (58 vagas). Bom para treinar com a prova anterior.')
) as v(slug, org, board, pos, num, title, situation, rs, re, ed, vac, url, opts, note)
join public.organizations o on o.slug = v.org
join public.exam_boards b on b.slug = v.board
join public.positions p on p.slug = v.pos
on conflict (slug) do nothing;

-- Editais IBAM de professor sem estrutura própria usam o modelo IBAM de Santos.
update public.exams e set template_exam_id = t.id
from public.exams t
where t.slug = 'santos-2026-79-professor-adjunto-i'
  and e.slug in ('guaruja-2026-pss-professor', 'sao-vicente-2025-professor')
  and e.template_exam_id is null;
