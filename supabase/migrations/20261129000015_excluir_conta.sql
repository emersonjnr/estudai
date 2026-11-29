-- 0015 — Excluir conta: referências a quem revisou/liberou não podem travar a exclusão (LGPD).
alter table public.questions drop constraint if exists questions_reviewed_by_fkey;
alter table public.questions add constraint questions_reviewed_by_fkey foreign key (reviewed_by) references auth.users(id) on delete set null;
alter table public.subscriptions drop constraint if exists subscriptions_granted_by_fkey;
alter table public.subscriptions add constraint subscriptions_granted_by_fkey foreign key (granted_by) references auth.users(id) on delete set null;
