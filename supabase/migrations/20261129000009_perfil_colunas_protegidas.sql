-- 0009 — Perfil: o aluno só edita colunas inofensivas.
-- (Revogar coluna não vale quando há GRANT na tabela inteira; o teste smoke:billing pegou isso.)
revoke insert, update on public.profiles from authenticated;  -- o perfil nasce pelo gatilho (security definer)
grant update (display_name, city, position_id, hours_per_day, study_weekdays, consent_terms_at) on public.profiles to authenticated;
-- trial_ends_at, tax_id e asaas_customer_id: só o servidor (chave secreta).
