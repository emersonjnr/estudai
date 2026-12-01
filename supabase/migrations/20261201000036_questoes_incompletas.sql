-- Provas anteriores incompletas: questão que depende de algo que não veio no texto extraído do PDF (termo grifado/sublinhado,
-- figura, texto de apoio perdido, enunciado cortado). Não é apagada: fica escondida do aluno com o motivo, para revisão.
alter table public.source_questions add column if not exists hidden_reason text;
alter table public.source_questions add column if not exists completeness_v text;
