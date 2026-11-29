-- 0008 — Assinaturas (Asaas): 30 dias grátis, depois plano mensal.
-- Planos: essencial (R$ 29,99) e essencial_ia (R$ 29,99 + R$ 9,99 do "IA+"). Ver src/lib/billing/plans.ts.
-- Dinheiro sempre em CENTAVOS. Mudança de status sempre por UPDATE condicional (idempotência).

alter table public.profiles
  add column if not exists trial_ends_at timestamptz,
  add column if not exists tax_id text,              -- CPF/CNPJ só dígitos (o Asaas exige de quem paga)
  add column if not exists asaas_customer_id text;   -- zerar quando tax_id mudar

-- Período grátis: 30 dias a partir do cadastro (inclusive para quem já se cadastrou).
update public.profiles set trial_ends_at = created_at + interval '30 days' where trial_ends_at is null;
alter table public.profiles alter column trial_ends_at set default (now() + interval '30 days');

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),     -- gerado por nós ANTES de chamar o Asaas
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('essencial', 'essencial_ia')),
  status text not null default 'PENDENTE' check (status in ('PENDENTE', 'ATIVA', 'ATRASADA', 'CANCELADA')),
  provider text not null default 'ASAAS',
  provider_id text unique,                           -- sub_...
  value_cents integer not null,
  paid_until date,                                   -- acesso pago garantido até esta data
  canceled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id, created_at desc);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider text not null default 'ASAAS',
  provider_id text not null unique,                  -- pay_...
  status text not null default 'PENDENTE' check (status in ('PENDENTE', 'PAGO', 'VENCIDO', 'ESTORNADO', 'CANCELADO')),
  value_cents integer not null,
  due_date date,
  invoice_url text,
  pix_payload text,
  pix_image text,
  paid_at timestamptz,
  checked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);
create index if not exists payments_sub_idx on public.payments (subscription_id);

create table if not exists public.provider_events (   -- idempotência do webhook
  id text primary key,                                -- body.id do evento (evt_...)
  event text not null,
  created_at timestamptz not null default now()
);

-- RLS: aluno só LÊ o que é dele; toda escrita é do servidor (chave secreta).
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.provider_events enable row level security;
create policy "ver minhas assinaturas" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy "ver meus pagamentos" on public.payments for select to authenticated using (user_id = (select auth.uid()));

grant select on public.subscriptions, public.payments to authenticated;
grant all on public.subscriptions, public.payments, public.provider_events to service_role;

-- O aluno não pode mexer no próprio período grátis nem no id de cliente do Asaas.
revoke update (trial_ends_at, asaas_customer_id) on public.profiles from authenticated;
