-- O nome do aluno não vem mais do e-mail ("emerson.oliveira.junior.2001" ficava feio na saudação).
-- Cadastro: só usa o nome informado; sem nome, fica vazio e o app pede "Como quer ser chamado?".
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, nullif(trim(new.raw_user_meta_data->>'name'), ''));
  return new;
end $$;

-- Quem ficou com o começo do e-mail como nome: limpa (a pessoa informa o nome de verdade no app).
update public.profiles p set display_name = null
from auth.users u
where u.id = p.user_id and p.display_name = split_part(u.email, '@', 1);
