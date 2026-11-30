-- Jornada: minutos de estudo por dia da semana (domingo = posição 1). Null = usa hours_per_day + study_weekdays.
alter table public.profiles
  add column if not exists week_minutes smallint[]
  check (week_minutes is null or (array_length(week_minutes, 1) = 7 and 0 <= all(week_minutes) and 720 >= all(week_minutes)));

grant update (week_minutes) on public.profiles to authenticated;
