-- Flashcards: teto de cards NOVOS por dia (as vencidas entram sempre). null = sem teto.
alter table public.profiles
  add column if not exists cards_new_cap smallint default 20 check (cards_new_cap is null or cards_new_cap between 1 and 999);
grant update (cards_new_cap) on public.profiles to authenticated;
create index if not exists card_reviews_user_time_idx on public.card_reviews (user_id, reviewed_at);
