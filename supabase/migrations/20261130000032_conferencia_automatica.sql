-- Conferência automática das respostas da IA nas provas anteriores: guarda a segunda opinião (modelo, letra, confiança,
-- se depende de imagem, problema) para o revisor ver; a questão sai sozinha só quando as duas IAs concordam com confiança alta.
alter table public.source_questions add column if not exists auto_check jsonb;
