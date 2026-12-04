# estudAI: Caderno de Estudos para concursos

**Plataforma de estudo para concursos públicos que monta o plano até a prova a partir do edital real, com revisão espaçada, questões no estilo da banca e IA com custo controlado.**

🔗 **No ar:** [estudai-xv3p.vercel.app](https://estudai-xv3p.vercel.app) · CI: lint, tipos, testes e build a cada PR

O projeto nasceu de um protótipo em HTML usado por uma professora que estudava para o concurso da Prefeitura de Santos ([`prototipo-caderno-de-estudos.html`](prototipo-caderno-de-estudos.html)). Virou um SaaS focado em **professores e bancários da Baixada Santista**, com uma base regional de provas antigas como diferencial.

## O que o aluno faz

- **Escolhe o concurso** (Santos, Praia Grande, SEDUC-SP, Banco do Brasil…) ou uma **trilha geral da carreira** quando ainda não há edital. A plataforma monta o **Meu Edital** com as partes, os pesos e os assuntos conferidos no PDF oficial.
- **Jornada**: um cronograma automático até a data da prova, recalculado a cada visita. Distribui estudo novo, revisões de 24h/7d/30d, flashcards, redação e simulados no tempo que o aluno tem em cada dia da semana, e avisa quando o edital não cabe até a prova.
- **Aula guiada e primeiro contato**: para assunto novo, uma aula em partes (conceito, exemplo, checagem), "como já caiu" com questões reais e pegadinhas da banca.
- **Questões**: blocos que misturam questões de provas reais (~60%) e inéditas geradas por IA (~40%), com correção no servidor (o gabarito nunca vai ao navegador), filtros por banca/ano/assunto e cadernos salvos.
- **Flashcards com FSRS**: revisão espaçada com Errei/Quase/Acertei, teto de cards novos por dia, cards gerados automaticamente a partir das aulas.
- **Simulados** no formato do edital (nota com pesos, mínimo por parte, gabarito comentado) e **correção de redação** pelos critérios da banca.
- **Acessibilidade**: tamanho de letra, alto contraste, fonte para leitura fácil, leitura em voz alta e tempo adicional no simulado.
- **Assinatura** via Asaas (Pix, boleto e cartão), com 30 dias grátis e cotas mensais de IA por plano.

## Engenharia

| | |
|---|---|
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript estrito · Tailwind 4 · Supabase (Postgres, Auth, Storage) · Vercel |
| **Dados** | 40+ migrações SQL versionadas, **RLS em todas as tabelas**, buckets privados. Acesso via supabase-js para respeitar a RLS ([ADR 001](docs/decisoes/001-supabase.md)) |
| **IA** | Camada própria com saída estruturada validada por zod, prompts versionados e registro de tokens, custo e latência por chamada. Modelos baratos ou grátis (Groq, Cerebras) para desenvolvimento e conferência; modelos pagos só quando liberados |
| **Qualidade das questões** | Questões inéditas são conferidas às cegas por uma segunda IA; só são aprovadas sozinhas com concordância e confiança ≥ 0,9. O resto vai para revisão no painel admin |
| **RAG sem custo** | Busca de texto em português no próprio Postgres para achar material de referência e questões parecidas |
| **Pipeline de provas** | Indexação de PDFs com OCR (tesseract.js), extração de questões e gabaritos, classificação por matéria e assunto, remoção de duplicadas |
| **Testes** | Vitest nas regras críticas (FSRS, nota com pesos, plano de estudos, sorteio da posição da resposta) e smoke tests de ponta a ponta contra o Supabase real (RLS, assinatura, simulado, trilhas) |
| **Decisões** | 10 ADRs em [`docs/decisoes/`](docs/decisoes/) e um [CHANGELOG](CHANGELOG.md) detalhado |

Mais detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Rodar local

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do Supabase
npm run dev                  # http://localhost:3000
```

### Banco (Supabase)

```bash
npx supabase login
npx supabase link --project-ref <ref-do-projeto>
npm run db:push              # aplica supabase/migrations/*
```

No painel: **Authentication → URL Configuration**. Coloque a URL do site e adicione `<site>/auth/confirm` às Redirect URLs (local e Vercel).

## Comandos principais

| Comando | O que faz |
|---|---|
| `npm test` | Regras críticas (FSRS, nota com pesos, plano, posição da resposta) |
| `npm run typecheck` / `npm run lint` | Tipos e lint |
| `npm run smoke` / `smoke:billing` / `smoke:mock` / `smoke:trilha` | Testes de ponta a ponta no Supabase real |
| `npm run corpus:download -- --dry` | Lista as provas públicas que seriam baixadas |
| `npm run acervo:indexar` / `npm run acervo` | Indexa os PDFs de provas e abre a busca local |
| `npm run questions:generate` / `questions:conferir` | Gera questões inéditas e faz a conferência automática |

A lista completa está em `package.json`.

## Estrutura

```
src/app/          telas (Next.js 16, App Router; o middleware se chama proxy.ts)
src/domain/       regras puras e testadas (plano, FSRS, nota, filtros)
src/lib/supabase/ clientes (usuário = RLS; admin = só jobs)
supabase/         migrações SQL + RLS
scripts/          pipeline de provas, geração de questões, aulas e cards
referencias/      editais estruturados, leis e textos de referência
docs/             arquitetura, ADRs, guias de operação
```

## Documentação

- Visão e requisitos do produto: [CLAUDE.md](CLAUDE.md)
- Arquitetura: [docs/ARQUITETURA.md](docs/ARQUITETURA.md) · Decisões: [docs/decisoes/](docs/decisoes/)
- Base regional de provas: [docs/fontes-provas.md](docs/fontes-provas.md)
- Planos e acessos: [docs/produto/planos-e-acessos.md](docs/produto/planos-e-acessos.md)
- Operação: [pagamentos (Asaas)](docs/operacao/pagamentos-asaas.md) · [login por e-mail](docs/operacao/login-email.md) · [acervo local](docs/operacao/acervo-local.md) · [radar de editais](docs/operacao/radar-editais.md)
