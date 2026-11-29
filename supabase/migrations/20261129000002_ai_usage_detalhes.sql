-- 0002 — ai_usage com o que precisamos para depurar e controlar custo
alter table public.ai_usage
  add column if not exists prompt_version text,
  add column if not exists cost_usd numeric(12,6) not null default 0,
  add column if not exists latency_ms int,
  add column if not exists ok boolean not null default true,
  add column if not exists error_code text;

create index if not exists ai_usage_user_day_idx on public.ai_usage (user_id, created_at);
create index if not exists ai_usage_task_idx on public.ai_usage (task, created_at);

-- Resumo diário para o painel admin (custo por tarefa e taxa de erro)
create or replace view public.ai_usage_daily
with (security_invoker = true) as
select
  date_trunc('day', created_at at time zone 'America/Sao_Paulo')::date as dia,
  task,
  model,
  count(*) as chamadas,
  count(*) filter (where not ok) as falhas,
  sum(input_tokens) as tokens_entrada,
  sum(output_tokens) as tokens_saida,
  round(sum(cost_usd), 4) as custo_usd,
  round(avg(latency_ms)) as latencia_media_ms
from public.ai_usage
group by 1, 2, 3;
