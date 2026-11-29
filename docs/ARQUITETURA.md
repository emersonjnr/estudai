# Arquitetura — Hub de Estudos para Concursos (v0.1, 29/11/2026)

> Status: **aprovada em 29/11/2026.** Nome provisório da interface: "Caderno de Estudos".
> Escopo do lançamento: **somente carreiras de professor**, na **Baixada Santista**.

## 1. Resumo em 10 linhas
1. App web **mobile-first e PWA**, feito para pessoas no geral com pouca familiaridade com tecnologia.
2. Ponto de partida: o protótipo "Caderno de Estudos" (edital → assuntos → caderno → cards → revisão espaçada → Método Reverso).
3. O aluno **escolhe o concurso** e a plataforma monta o "Meu Edital", o plano até a prova e o treino diário.
4. Diferencial: **inteligência regional**, com uma base interna de provas da Baixada (IBAM sobretudo) que dá incidência real por tópico e o estilo da banca.
5. As questões que o aluno vê são **inéditas**, geradas por IA com base em fontes e revisadas. As provas reais ficam só para uso interno.
6. A IA **corrige e completa**, mas **não escreve o resumo pelo aluno**.
7. Stack: Next.js + TypeScript + Tailwind, com Supabase (Auth, Postgres, Storage, RLS), Drizzle, API do Claude no servidor e Inngest para jobs.
8. Os dados são por usuário, protegidos por RLS. Os uploads são privados.
9. Os custos de IA são controlados por cota por plano, cache de questões compartilhadas e Batch API nos lotes.
10. A entrega é feita em fases pequenas, sempre com deploy de preview na Vercel.

## 2. Stack e por quê
| Camada | Escolha | Por quê |
|---|---|---|
| Front + back | **Next.js 15 (App Router) + TypeScript estrito** | SSR rápido em 4G, route handlers e server actions para a IA no servidor, e deploy nativo na Vercel |
| UI | **Tailwind + Radix/shadcn**, com tema "caderno" | Acessível (WCAG AA) e com componentes prontos que adaptamos ao visual do protótipo |
| Banco/Auth/Arquivos | **Supabase** | Auth (e-mail mágico + Google), Postgres, Storage privado e **RLS** num só lugar. O plano grátis basta no início ([ADR 001](decisoes/001-supabase.md)) |
| Acesso a dados | **supabase-js + SQL versionado** (Supabase CLI) | O cliente do usuário respeita a RLS. O Drizzle foi descartado porque ignora a RLS ([ADR 001](decisoes/001-supabase.md)) |
| IA | **API do Claude** (`@anthropic-ai/sdk`), só no servidor | Lê PDF e imagem direto (OCR estruturado), tem saída estruturada validada com zod e streaming ([ADR 002](decisoes/002-ia-e-ocr.md)) |
| Jobs | **Inngest** | Importação de prova/edital, OCR e geração em lote com retry. Tem plano grátis |
| Revisão espaçada | **FSRS** (`ts-fsrs`), com os botões Errei/Quase/Acertei | Retém melhor que o Leitner. Mantemos a interface simples ([ADR 003](decisoes/003-fsrs.md)) |
| E-mail / Push | Resend / Web Push (PWA) | Lembrete diário |
| Observabilidade | Sentry + PostHog + logs estruturados (pino) | Logs sem dado sensível |
| Pagamento | **Fase 5** (Asaas ou Mercado Pago, por causa do Pix recorrente) | Depende de CNPJ/MEI |
| Testes/CI | Vitest (regras críticas), Playwright (fluxos) e GitHub Actions | |

## 3. Modelo de dados (resumo)
O modelo é **agnóstico de carreira** (já nasce pronto para saúde, guarda etc.), mas a UI do lançamento só mostra Educação.

**Catálogo (público, editado pelo admin)**
- `careers` → `positions` (cargos)
- `organizations` (prefeituras) → `exams` (edital: nº, banca, datas, vagas, salário, link, situação)
- `exam_boards` (bancas + `style_profile` JSON: nº de alternativas, tipos de questão, pegadinhas, distribuição de letras)
- `exam_parts` (estrutura da prova: nome, nº de questões, peso, ordem) + `exam_rules` (alternativas, duração, nota mínima, redação JSON com critérios e linhas)
- `topics` **canônicos** (tipo: lei | autor_obra | documento | conteudo), compartilhados entre editais
- `exam_topics` (tópico × edital × parte, com `incidence` calculada da base de provas)
- `bibliography` (autor, obra, editora → topic), `legal_texts` (texto oficial versionado → topic)

**Base regional de provas (privada, só serviço/admin, nunca exposta ao aluno)**
- `source_exams` (prova real: órgão, banca, ano, cargo, URL de origem, hash do PDF, licença/observação)
- `source_questions` (enunciado, alternativas, gabarito, nº, tipo de questão, `topic_id`, confiança da extração, `review_status`)
- Uso: incidência por tópico, perfil da banca, exemplos de estilo para o gerador (só internos) e conjunto de avaliação

**Do aluno (protegido por RLS: `user_id = auth.uid()`)**
- `profiles` (cidade, cargo-alvo, horas/dia, dias da semana, consentimentos LGPD)
- `user_exams` ("Meu Edital": aponta para `exams` ou é manual) → `user_parts` → `user_topics` (status, prioridade, revisões 24h/7d/30d; liga a `topics` quando houver, para o progresso valer entre editais)
- `notes` (caderno HTML sanitizado, por user_topic)
- `cards` + `card_reviews` (estado FSRS, histórico)
- `questions` (origem ia | aluno | licenciada; status; confiança; banca; tópico; `correct_index` sorteado no código) + `question_attempts`
- `study_sessions` (Método Reverso: etapas, tempos, questões, acertos), `study_plans` + `plan_days`
- `mock_exams` + `mock_results`, `essays` + `essay_reviews`
- `uploads` (Storage privado, bucket por usuário)
- `ai_usage` (tokens por chamada/usuário/tarefa), `reports` (erro reportado), `audit_log`, `subscriptions` (Fase 5)

**Mudanças em relação ao protótipo:** o JSON único vira tabelas. O `log` vira `study_sessions`. `subject` vira `user_topic` + `notes` + `cards`. O cronograma fixo (`PLAN`) passa a ser gerado (`plan_days`).

## 4. Fluxos principais
1. **Onboarding (3 passos):** cargo → concurso (ou "ainda não sei") → horas/dia e data da prova. Cria o `user_exam` a partir do edital estruturado, com prioridade = incidência × peso. Depois oferece o diagnóstico.
2. **Sessão diária (Método Reverso):** 15 questões/dia, distribuídas por `incidência × peso da parte × (1 − acerto do aluno)` → análise dos erros (modelo de 4 linhas: Tema · Regra certa · Minha pegadinha · Macete) → micro-resumo escrito pelo aluno → a IA corrige e sugere cards.
3. **Treino de cards:** FSRS e os botões Errei/Quase/Acertei. Nos cards de escrever, há "Conferir minha resposta" e "Me explica".
4. **Importação de prova (admin, Fase 3):** PDF → job Inngest → Claude lê o PDF (inclusive escaneado) e devolve JSON (questões, alternativas, gabarito) → zod valida → regras automáticas (4 alternativas, nº de questões bate com o edital) → classificação por tópico → **revisão humana** → entra na base interna.
   - O IBAM publica **gabarito por candidato** (provas embaralhadas). Cada `source_exam` guarda o tipo/versão do caderno e o gabarito correspondente.
5. **Geração de questões:** perfil da banca + tópico + trecho de referência (lei, documento ou resumo validado) → geração → **IA revisora** → regras automáticas (uma só correta, alternativas distintas, letra sorteada no código) → confiança → amostragem humana → cache compartilhado por (banca, tópico).

## 5. IA: modelos e custo estimado
Modelo padrão: **Claude Opus 5.5** (`claude-opus-5-5`, US$ 4 / US$ 20 por milhão de tokens de entrada/saída). Tarefas simples e de alto volume (classificar tópico, "conferir resposta") são candidatas ao **Haiku 5.5** (US$ 0,10 / US$ 0,50) ou ao **Sonnet 5.5** (US$ 2 / US$ 10). A troca só acontece **depois de medir a qualidade no conjunto de avaliação**, e quem decide é o dono do produto.

| Tarefa | Tokens aprox. | Custo/uso (Opus 5.5) |
|---|---|---|
| Ler uma prova de 16 páginas (OCR + estrutura) | 40k entrada / 15k saída | ~US$ 0,46 (≈ US$ 0,23 via Batch API) |
| Bloco de 15 questões + revisora | ~18k / 8k | ~US$ 0,23 (**compartilhado** entre alunos depois de revisado) |
| Correção de redação | ~3k / 3k | ~US$ 0,07 |
| Conferir resposta / Me explica | ~1,5k / 0,4k | ~US$ 0,014 |
| Caderno → cards | ~3k / 2k | ~US$ 0,05 |

- **Base regional** (~50 provas): ~US$ 12–25, uma vez só.
- **Aluno ativo/mês** (30 conferências, 10 explicações, 4 redações, 20 caderno→cards): **~US$ 1,50** (≈ R$ 9). As questões vêm do cache.
- **Infra no início:** Vercel Hobby/Pro (US$ 0–20) + Supabase Free/Pro (US$ 0–25) + Inngest Free + Resend Free.
- **Teto sugerido:** R$ 300/mês até ~30 alunos ativos, com cota por plano.

## 6. Segurança, LGPD e direitos autorais
- RLS em todas as tabelas do aluno. A chave `service_role` fica só no servidor e nos jobs.
- Tudo o que o usuário envia é **dado, não instrução**: vai num bloco delimitado no prompt, com uma regra explícita no system prompt e saída estruturada.
- Rate limit nas rotas de IA (por usuário e por IP) e cota em `ai_usage`.
- **Provas de terceiros:** a base fica interna, guarda a URL de origem, não é redistribuída e não aparece para o aluno. O aluno vê só questões inéditas e, no máximo, o **link** para a prova oficial. *Antes de exibir qualquer questão original, consultar um advogado.*
- **Sem scraping de plataformas pagas** (Estratégia, QConcursos etc.): viola os termos de uso e o direito autoral delas.
- LGPD: consentimento no cadastro, exportar e apagar meus dados (Fase 5) e logs sem conteúdo do caderno.

## 7. Riscos
| Risco | Mitigação |
|---|---|
| Legislação ou autor atribuídos errado | Só publicar com texto oficial cadastrado; IA revisora; botão "reportar erro" |
| Questões geradas não parecem da banca | Perfil de estilo a partir da base real + conjunto de avaliação comparando com as provas reais |
| PDF escaneado ruim / gabarito por candidato | Confiança por questão, revisão humana e vínculo prova↔versão do gabarito |
| Custo de IA disparar | Cotas, cache compartilhado, Batch API e medição por usuário desde o dia 1 |
| Direito autoral das provas | Uso interno, link para a fonte e parecer jurídico antes de qualquer exibição |
| Público com pouca familiaridade com tecnologia | Botões grandes, linguagem de professora e teste com a professora do protótipo a cada fase |

## 8. Nome, marca e domínio (3 opções — confirmar disponibilidade no registro.br)
1. **Caderno da Prô** — `cadernodapro.com.br`. Acolhedor, fala direto com o público e continua o protótipo. *(minha recomendação)*
2. **EstudAí** — `estudai.com.br`. Curto, tem "IA" no nome e é o nome da pasta do projeto. Pode já estar registrado.
3. **Prô Aprovada** — `proaprovada.com.br`. Foca no resultado, mas é menos abrangente quando entrarem outras carreiras.

Identidade: papel pautado, caneta azul (#1F4FD1), marca-texto amarelo (#FFE36B), tipografia manuscrita só nos títulos e sans legível no corpo, com tema claro e escuro.

## 9. Fases
- **Fase 1 — protótipo na nuvem:** auth, onboarding, Meu Edital (manual + preset Santos 79/2026), caderno, cards + FSRS, sessão do Método Reverso, painel, importador do JSON do protótipo, PWA e deploy.
- **Fase 1.5 — base regional (em paralelo, sem UI de aluno):** importar as provas listadas em [fontes-provas.md](fontes-provas.md), classificar por tópico e gerar a incidência e o perfil IBAM v1.
- **Fases 2 a 6:** como no CLAUDE.md.

## 10. Decisões pendentes do dono do produto
- Nome e domínio (seção 8)
- Teto de orçamento mensal (sugestão: R$ 300)
- Revisora de conteúdo (a professora do protótipo?)
- Prazo / próximo concurso-alvo
- CNPJ/MEI (necessário só na Fase 5)
