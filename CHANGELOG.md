# Changelog

## [Não lançado]
### Adicionado
- 2026-11-29: modo dev da IA no Groq (grátis); modelos pagos só com AI_MODE=prod ou AI_ALLOW_PAID=1; checagem de alternativas com numeração romana.
- 2026-11-29: hub de carreiras na tela de entrada (Professores disponível; Bancários/BB em desenvolvimento; outras em breve) — ADR 005, migração 0003.
- 2026-11-29: camada de IA via Microsoft Foundry (Claude Sonnet 5.5 + GPT-6 Luna) com saída estruturada (zod), logs JSON sem dados do aluno e registro de tokens/custo/latência em ai_usage (migração 0002).
- 2026-11-29: prompts versionados (conferir resposta, me explica, gerar questões IBAM, extrair prova de PDF), checagens automáticas de questões e script de avaliação `npm run ai:eval`.
- 2026-11-29: projeto Next.js 16 + TypeScript + Tailwind 4; login por link mágico (Supabase); abas Início, Meu Edital e Treinar com o visual de caderno.
- 2026-11-29: migração inicial do banco (catálogo, base regional, dados do aluno) com RLS em todas as tabelas e buckets privados `uploads` e `corpus`.
- 2026-11-29: regras críticas testadas: FSRS com Errei/Quase/Acertei, nota com pesos do edital, distribuição das 15 questões do dia e sorteio da posição da resposta certa.
- 2026-11-29: pipeline da base regional, etapa 1 (lista de fontes públicas + download com hash para o bucket privado).
- 2026-11-29: CI no GitHub Actions (lint, tipos, testes, build).
- 2026-11-29: documento de arquitetura, ADRs 001–004 e levantamento das fontes de provas.

### Alterado
- Link mágico usa a origem real da requisição (produção, preview ou local), não uma variável fixa.
- CI: actions/checkout e setup-node v5 (Node 20 descontinuado no GitHub).
- ADR 001: Drizzle descartado (ignora a RLS); acesso via supabase-js + SQL versionado.
