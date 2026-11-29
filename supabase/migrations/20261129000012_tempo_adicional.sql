-- 0012 — Tempo adicional no simulado (quem tem esse direito no edital, como pessoas com deficiência).
alter table public.profiles add column if not exists extra_time_minutes smallint not null default 0
  check (extra_time_minutes between 0 and 180);
grant update (extra_time_minutes) on public.profiles to authenticated;
