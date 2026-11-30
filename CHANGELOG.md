# Changelog

## [Não lançado]
### Adicionado
- 2026-11-30: carreira Bancários aberta com Banco do Brasil – Escriturário (edital 2022, Cesgranrio: 70 questões, 100 pontos; assuntos provisórios) e escolha de carreira no onboarding (migração 0017). Admin → Provas e editais: upload de PDF direto ao armazenamento privado, texto extraído sem IA, questões reais organizadas aos pedaços (grátis) e distribuição de formatos da banca usada pelo gerador (migração 0016). Mutirão: rodadas com estilos girados.
- 2026-11-29: Minha conta (sair, baixar dados, excluir conta com cancelamento da assinatura; link do admin só para admins; migração 0015). Mutirão de questões: referências oficiais de legislação (Câmara, texto atualizado) e rascunhos de autores; 76 questões para revisão (Groq, custo zero). Radar: PCI Concursos como 2ª fonte (migração 0014). Geração de questões em produção sai do Sonnet (só confere).
- 2026-11-29: radar de editais (IBAM): cron diário, detecção de concursos e mudanças, documentos oficiais, aviso automático aos alunos quando sai documento novo (retificação etc.), tela Admin → Radar (cadastrar, vincular, ignorar), "Documentos oficiais" no Meu Edital. Migração 0013, `npm run radar`, `smoke:radar`.
- 2026-11-29: acessibilidade: painel (letra A/A+/A++, alto contraste, leitura mais fácil com fonte Atkinson, menos movimento, velocidade da voz) aplicado antes da pintura; "🔊 Ouvir" em cards, explicações e simulado (voz do aparelho, grátis); tempo adicional no simulado (migração 0012); pular para o conteúdo; rótulos para leitor de tela. Vercel pula build quando o site não muda.
- 2026-11-29: vários concursos (Essencial 1, IA+ até 3, limite no banco), tela Meus concursos (abrir, arquivar, voltar a estudar); catálogo em abas (abertos, prova em breve, previstos, concluídos); carreiras visíveis no onboarding. Migração 0011.
- 2026-11-29: simulado no formato do edital (nota com pesos, gabarito comentado, pontos fracos; gabarito protegido até a entrega); cotas mensais de IA por plano; IA no app: Conferir minha resposta, Me explica (treino) e Caderno → cards com pré-visualização (IA+); área admin (painel, revisão de questões, acesso cortesia). ADR 008, migração 0010, `smoke:mock`.
- 2026-11-29: assinatura via Asaas (ADR 007): 30 dias grátis, Essencial R$ 29,99 e Essencial + IA+ R$ 39,98; Pix/boleto/cartão; webhook idempotente + polling; modo leitura sem plano; tela Minha assinatura; aviso de fim do período grátis; baixar meus dados (LGPD). Migrações 0008/0009. Testes `smoke:billing` e regras de acesso.
- 2026-11-29: banco de questões por banca (ADR 006): migrações 0006/0007, `questions:generate`, `questions:stats`, `corpus:extract`; download de provas liga banca e órgão. Concursos: SEDUC-SP 01/2026 (FGV, inscrições até 15/02/2027), Mongaguá 003/2026 (prova 12/12/2026), Itanhaém 03/2026, Guarujá PSS 2026, São Vicente 2025. Onboarding diz se o edital é próprio, modelo ou ainda não estruturado.
- 2026-11-29: catálogo mostra concursos por situação (inscrições abertas → previstos → já realizados); Praia Grande 003/2026 (IBAM, inscrições até 10/12/2026) com estrutura provisória pelo modelo de Santos. Teste de ponta a ponta `npm run smoke` (permissões + RLS + fluxo do app).
- 2026-11-29: Fase 1 — onboarding em 3 passos; Meu Edital (catálogo Santos 79/2026 com 57 assuntos ou edital manual; partes e assuntos editáveis; status, prioridade, carimbos 24h/7d/30d, % de acerto e alerta de ponto fraco); caderno com salvamento automático e "Virar card"; cards de pergunta/resposta e múltipla escolha; Treinar com FSRS (Errei/Quase/Acertei, errado volta no fim); Início com indicadores, contagem regressiva, Método Reverso com cronômetros e progresso por parte. Migração 0004.
- 2026-11-29: login por código de 6 dígitos (além do link) — funciona no celular mesmo quando o link abre em outro navegador. Guia em docs/operacao/login-email.md.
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
- Migração 0005: permissões explícitas da API (projetos novos do Supabase não liberam tabelas criadas por SQL), corrigindo "Não consegui salvar" e catálogo vazio.
- Link mágico usa a origem real da requisição (produção, preview ou local), não uma variável fixa.
- CI: actions/checkout e setup-node v5 (Node 20 descontinuado no GitHub).
- ADR 001: Drizzle descartado (ignora a RLS); acesso via supabase-js + SQL versionado.
