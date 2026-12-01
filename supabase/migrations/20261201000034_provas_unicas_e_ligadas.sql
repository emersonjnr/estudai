-- Provas anteriores sem repetição e ligadas aos assuntos do edital.
--
-- 1) content_key: a "impressão digital" do conteúdo da questão (enunciado + alternativas, só letras e números, em minúsculas).
--    A mesma questão aparece em várias provas (ex.: a parte de conhecimentos gerais igual para 10 cargos); o aluno vê uma só.
alter table public.source_questions
  add column if not exists content_key text
  generated always as (
    md5(regexp_replace(lower(stem), '[^[:alnum:]]+', '', 'g') || regexp_replace(lower(options::text), '[^[:alnum:]]+', '', 'g'))
  ) stored;
create index if not exists source_questions_content_key_idx on public.source_questions (content_key);

-- 2) Cada assunto do catálogo aponta para a matéria e os assuntos das provas anteriores (src/domain/past-topics.ts),
--    para a página do assunto oferecer "questões de provas reais deste assunto". Preenchido por npm run acervo:mapear.
alter table public.topics add column if not exists past_area text;
alter table public.topics add column if not exists past_subtopics text[];
