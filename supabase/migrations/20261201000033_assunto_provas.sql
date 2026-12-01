-- Provas anteriores organizadas por matéria E assunto (como nos sites de questões): a IA classifica cada questão numa
-- lista fixa de assuntos por matéria (src/domain/past-topics.ts). classified_v guarda a versão do classificador.
alter table public.source_questions add column if not exists subtopic text;
alter table public.source_questions add column if not exists classified_v text;
create index if not exists source_questions_area_subtopic_idx on public.source_questions (area, subtopic);
