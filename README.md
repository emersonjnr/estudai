# Caderno de Estudos — concursos de professor na Baixada Santista

SaaS de estudo para concursos públicos, nascido do protótipo `prototipo-caderno-de-estudos.html`.

- Visão e requisitos: [CLAUDE.md](CLAUDE.md)
- Arquitetura: [docs/ARQUITETURA.md](docs/ARQUITETURA.md) · Decisões: [docs/decisoes/](docs/decisoes/)
- Base regional de provas: [docs/fontes-provas.md](docs/fontes-provas.md) · [ADR 004](docs/decisoes/004-base-regional-e-rag.md)

## Rodar local
```bash
npm install
cp .env.example .env.local   # preencha com as chaves do Supabase
npm run dev                  # http://localhost:3000
```

## Banco (Supabase)
```bash
npx supabase login
npx supabase link --project-ref <ref-do-projeto>
npm run db:push              # aplica supabase/migrations/*
```
No painel: **Authentication → URL Configuration**. Coloque a URL do site e adicione `<site>/auth/confirm` às Redirect URLs (local e Vercel).

## Comandos
| Comando | O que faz |
|---|---|
| `npm test` | Regras críticas (FSRS, nota com pesos, 15 questões/dia, posição da resposta) |
| `npm run typecheck` / `npm run lint` | Tipos e lint |
| `npm run corpus:download -- --dry` | Lista as provas públicas que serão baixadas |
| `npm run smoke` / `smoke:billing` / `smoke:mock` | Testes de ponta a ponta no Supabase real (estudo / assinatura / simulado, cortesia e cota) |
| `npm run corpus:download` | Baixa as provas para o bucket privado `corpus` (precisa de `SUPABASE_SECRET_KEY`) |

## Estrutura
```
src/app/          telas (Next.js 16, App Router; o middleware agora se chama proxy.ts)
src/domain/       regras puras e testadas
src/lib/supabase/ clientes (usuário = RLS; admin = só jobs)
supabase/         migrações SQL + RLS
scripts/corpus/   pipeline da base regional de provas
```

Pagamentos: [docs/operacao/pagamentos-asaas.md](docs/operacao/pagamentos-asaas.md) · Login por e-mail: [docs/operacao/login-email.md](docs/operacao/login-email.md)
