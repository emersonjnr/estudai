-- Conferência automática das questões INÉDITAS (geradas pela IA): segunda opinião às cegas de outro modelo.
-- Aprovada sozinha só quando a referência é texto oficial e as duas IAs concordam com confiança alta; o resto vai para revisão.
alter table public.questions add column if not exists auto_check jsonb;
