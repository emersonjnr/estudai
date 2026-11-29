-- 0007 — question_bank_by_board: separa provas (com questões) de editais/gabaritos guardados.
drop view if exists public.question_bank_by_board;
create view public.question_bank_by_board
with (security_invoker = true) as
select
  b.slug as banca,
  b.name as banca_nome,
  (select count(*) from public.source_exams se where se.board_id = b.id and se.extraction_status not like 'nao_aplica%') as provas_reais,
  (select count(*) from public.source_exams se where se.board_id = b.id and se.extraction_status like 'nao_aplica%') as editais_e_gabaritos,
  (select count(*) from public.source_questions sq join public.source_exams se on se.id = sq.source_exam_id where se.board_id = b.id) as questoes_reais,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'aprovada') as ineditas_aprovadas,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'em_revisao') as ineditas_em_revisao,
  (select count(*) from public.questions q where q.board_id = b.id and q.origin = 'ia' and q.status = 'rejeitada') as ineditas_rejeitadas
from public.exam_boards b;
revoke all on public.question_bank_by_board from anon, authenticated;
grant select on public.question_bank_by_board to service_role;
