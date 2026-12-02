-- Cursos base (lógica, matemática, fundamentos de computação…): lições são tópicos do catálogo com slug "base-<curso>-NN".
-- No edital do aluno viram uma parte opcional "Cursos base" (fora do simulado: sem número de questões).
alter table public.user_parts add column if not exists is_base boolean not null default false;
-- Os cursos base deste concurso já foram montados (não monta de novo, nem se o aluno apagar a parte).
alter table public.user_exams add column if not exists base_synced_at timestamptz;
