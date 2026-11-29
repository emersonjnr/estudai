# PROMPT — Construir o SaaS "Hub de Estudos para Concursos" (SP / Baixada Santista)

> Cole este documento inteiro como primeira mensagem para o Claude (de preferência no Claude Code, dentro de uma pasta vazia do projeto). Anexe também o arquivo `prototipo-caderno-de-estudos.html`, que é o protótipo funcional em que este produto se baseia.

---

## 0. Quem você é e como vamos trabalhar

Você é o **arquiteto, engenheiro full-stack líder e parceiro de produto** deste projeto. Tem liberdade para propor, decidir e questionar. Eu sou o dono do produto. Sou desenvolvedor, mas quero que você conduza as decisões técnicas e me explique o porquê das escolhas importantes.

**Regras de trabalho:**
1. **Antes de escrever código**, leia este documento e o protótipo anexo inteiros. Depois me faça as perguntas da seção 12 que ainda não estiverem respondidas, no máximo 10 por rodada, agrupadas por tema e com uma recomendação sua em cada uma, para eu só confirmar ou trocar.
2. Em seguida, escreva um **documento de arquitetura curto** (`docs/ARQUITETURA.md`): stack, modelo de dados, fluxos principais, custos estimados e riscos. Espere minha aprovação.
3. Trabalhe **em fases pequenas e entregáveis** (seção 10). Cada fase termina com algo que roda, com testes do que é crítico e com o deploy de preview na Vercel.
4. Registre cada decisão importante em `docs/decisoes/NNN-titulo.md` (formato ADR curto: contexto, decisão, alternativas, consequências).
5. Quando houver duas boas opções, **escolha uma, diga qual e por quê** e siga em frente. Só pare para perguntar quando a decisão for cara de desfazer: modelo de dados central, provedor de pagamento, autenticação, custos recorrentes.
6. Mantenha `README.md`, `.env.example` e um `CHANGELOG.md` sempre atualizados.
7. Escreva a interface **em português do Brasil**, com linguagem simples. O público principal tem **pouca familiaridade com tecnologia**.

---

## 1. O que já existe: o protótipo (leia o HTML anexo)

O protótipo é um app de página única (HTML + JS puro) chamado **"Caderno de Estudos"**, usado de verdade por uma professora que estudava para o concurso de **Professor Adjunto I da Prefeitura de Santos (banca IBAM, edital 79/2026)**. Ele funcionou muito bem e é a base deste SaaS. **Replique tudo o que ele faz e melhore.**

### 1.1 Telas e funcionalidades do protótipo
**Início (painel)**
- Saudação, data e quatro indicadores: assuntos dominados (com anel de progresso), cards para revisar hoje (clicável), dias seguidos estudando (sequência) e % de acerto geral nas questões.
- **Reta final / cronograma:** lista de dias com data, tema e o que estudar (autor – livro, leis, documentos), contagem regressiva até a prova, o dia de hoje destacado e um botão ✓ para marcar o dia como feito.
- **Estudo de hoje (Método Reverso):** escolhe-se o assunto e há três etapas com cronômetro: ① questões (50 min), ② análise dos erros (40 min) e ③ micro-resumo (30 min). Cada etapa tem um check. Depois a pessoa lança "questões feitas" e "acertos" e conclui a sessão, que vai para o histórico.
- Progresso por parte do edital, em barras.

**Meu Edital**
- O edital é organizado em **partes**, que seguem a estrutura do edital real (ex.: "Língua Portuguesa – 5 questões, peso 1", "Conhecimentos Gerais – 10 questões, peso 2", "Conhecimentos Específicos – 25 questões, peso 3"). A pessoa pode criar, renomear e apagar partes.
- Dentro de cada parte há **assuntos**, que a própria pessoa escreve. Também existem sugestões rápidas e um **botão para importar um edital pronto** (preset), que cria de uma vez todas as partes e os assuntos e livros, já com prioridade.
- Cada assunto tem: título, parte, **status** (🌱 Não iniciado, 📖 Estudando, 🔁 Revisar, 🏆 Dominado), **prioridade** (Alta, Média, Baixa) e o desempenho calculado a partir das sessões (% de acerto, com alerta de ponto fraco abaixo de 60%).
- **Carimbos de revisão** de 24h, 7 dias e 30 dias, com as datas calculadas a partir da primeira sessão.
- **Caderno** (editor de texto rico estilo Word): negrito, itálico, sublinhado, listas, marca-texto e limpar formatação. Salva sozinho. Tem a ação **"🃏 Virar card"**: seleciona-se um trecho, ele vira a resposta e a pessoa escreve a pergunta.
- **Cards de fixação** do assunto: criar card manual (pergunta e resposta, ou múltipla escolha com alternativas e a correta marcada), apagar e ver o nível (0 a 5) e a próxima revisão.
- **"✨ Transformar meu caderno em cards"** (IA): lê **somente** o que a pessoa escreveu no caderno, sugere de 3 a 8 cards (mistura de pergunta e resposta com múltipla escolha no estilo da banca) e mostra uma **pré-visualização com checkbox**, para a pessoa escolher o que guardar. Se a IA notar algo que parece errado no resumo, ela avisa e não cria card sobre aquilo.

**Treinar**
- Revisão espaçada (Leitner simplificado): intervalos de **1, 2, 4, 7, 15 e 30 dias** por nível. Errei: nível 0 e volta amanhã, e o card ainda reaparece no fim da sessão. Quase: mantém o nível e volta amanhã. Acertei: sobe um nível.
- Opções de sessão: cards de hoje, todos, por parte do edital ou por assunto.
- **Múltipla escolha:** a pessoa clica numa alternativa, a interface mostra certa ou errada e a explicação.
- **Pergunta e resposta:** a pessoa **escreve na caixinha** o que lembra, depois vê a sua resposta ao lado da certa. Há o botão **"🤖 Conferir minha resposta"** (a IA diz o que acertou, o que faltou e sugere Acertei/Quase/Errei) e o botão **"🤖 Me explica melhor"**, com explicação curta e um macete.
- Tela final com acertos, "quase" e erros, e uma mensagem motivadora.

**Outros detalhes**
- Mobile-first, com abas embaixo (Início, Meu Edital, Treinar) e selo com o número de cards do dia.
- Visual de "caderno de professora": papel pautado, caneta azul, marca-texto amarelo. Tema claro e escuro, acessível (foco visível, `prefers-reduced-motion`).
- Diálogos próprios (sem `alert`/`confirm`), toasts e indicador de salvamento ("☁️ Tudo salvo").
- Dados por usuário, guardados na nuvem, com fallback para o aparelho.

### 1.2 Modelo de dados do protótipo (referência)
```
meta: { parts:[{id,name,color}], log:[{d:'YYYY-MM-DD', s:subjectId, q, ok, st:[bool,bool,bool]}], planDone:{'YYYY-MM-DD':true} }
subject: { id, part, title, priority:'alta'|'media'|'baixa'|'', status:'nao'|'estudando'|'revisar'|'dominado',
           notes:html, revs:{r1,r7,r30}, created,
           cards:[ {id, type:'mc', q, options[], correct, exp, box, due} | {id, type:'flash', q, a, box, due} ] }
```

---

## 2. O que aprendemos usando o protótipo (requisitos de produto, não ignore)

1. **Método Reverso funciona, mas causa estranheza.** A pessoa sente que "não está estudando" porque começa pelas questões. O produto precisa **mostrar a evolução** (antes x depois por assunto, erros que viraram acertos) para dar segurança.
2. **O resumo tem que ser escrito pelo próprio aluno.** Quando a IA escreveu os resumos, a aluna sentiu que não aprendia. A IA **corrige e completa**; ela não escreve o resumo no lugar do aluno. Use o modelo de 4 linhas para cada erro: **Tema · Regra certa · Minha pegadinha · Macete**.
3. **15 questões por dia, no total**, e não 15 por tema. Elas são distribuídas por **incidência na banca + pontos fracos do aluno**.
4. **As questões precisam imitar a banca de verdade.** No IBAM: 4 alternativas, enunciado longo citando autor e ano, proposições I a IV ("quantas estão corretas" / "apenas I e III"), "assinale a INCORRETA/EXCETO", situações de sala de aula e lacunas de lei. **Varie a letra da resposta certa.** Num bloco em que quase tudo era B ou C, a aluna percebeu.
5. **Diagnóstico inicial com uma prova anterior real** (enviada pelo aluno) é o melhor ponto de partida. A plataforma deve aceitar upload de prova em PDF, inclusive escaneada (com OCR), e de foto do gabarito escrito à mão. A partir disso calcula a nota com os **pesos do edital** e mapeia os pontos fracos.
6. **Reconhecer x lembrar.** O aluno ia bem nos cards de múltipla escolha e mal nos de escrever. A prova é de múltipla escolha, mas o card de escrever fixa mais. Mantenha os dois tipos e **explique isso na interface**.
7. **Muitos alunos preferem caderno de papel.** Ofereça **"foto do meu caderno → cards"** e "foto do meu resumo → correção".
8. **Ansiedade é real.** Mensagens humanas, sem culpa, lembrando o progresso e com orientações de véspera (dormir, checklist do dia da prova).
9. **Redação:** os editais trazem critérios (ex.: Santos: conteúdo 20, estrutura 20, linguagem 60, −2 por erro, de 20 a 25 linhas, nota mínima 50). A correção usa os **critérios do edital** e é feita **parágrafo a parágrafo**, com um molde de 4 parágrafos e as 3 perguntas por argumento (o que faz / por que funciona / exemplo). O aluno pode argumentar **pela prática da sala de aula**, sem precisar citar autores.
10. **Bibliografia do edital:** o aluno quer ver "autor – nome do livro" e ir atrás. Quando não houver questões prontas sobre um livro, a IA gera um bloco, mas **avisa quando não tem segurança** sobre o conteúdo do livro e pede material (sumário, trechos, PDF).
11. **Simplicidade acima de tudo.** Sem planilhas e sem fórmulas. Tudo com botões grandes, linguagem de professora e feedback imediato.

---

## 3. Visão do produto (o SaaS)

**Um hub de estudos para concursos públicos**, começando pelo **estado de São Paulo** e, no início, pela **Baixada Santista** (Santos, São Vicente, Praia Grande, Guarujá, Cubatão, Bertioga, Mongaguá, Itanhaém, Peruíbe), com **várias profissões e cargos**.

- **Lançamento:** Educação (Professor de Educação Básica I / Professor Adjunto I, Professor II por área, Educação Especial). A arquitetura já deve nascer pronta para outras carreiras (saúde, administrativo, guarda municipal, TI…).
- **Proposta de valor:** "Você escolhe o seu concurso, a plataforma monta o seu edital, o seu plano até o dia da prova e o seu treino diário no estilo da banca, e acompanha a sua evolução."

### 3.1 Conceitos do domínio
- **Profissão / Carreira** → **Cargo** (ex.: Professor Adjunto I).
- **Órgão** (Prefeitura de Santos) → **Concurso / Edital** (nº 79/2026, banca IBAM, datas, vagas, salário, situação).
- **Estrutura da prova:** partes, número de questões, pesos, alternativas, duração, nota mínima, redação (critérios, linhas) e títulos.
- **Conteúdo programático:** tópicos, legislação, **bibliografia (autor, obra, editora)**, documentos oficiais.
- **Banca:** perfil de estilo (alternativas, tipos de questão, pegadinhas recorrentes) e provas anteriores.
- **Tópico canônico:** "LDB 9.394/96", "Ferreiro – Psicogênese da língua escrita" etc. É **compartilhado entre editais**, para reaproveitar o estudo de um concurso no próximo. Ex.: o aluno que estudou para Santos começa Praia Grande já com o progresso nos tópicos em comum.

### 3.2 Funcionalidades-alvo
1. **Catálogo de concursos** (filtros: cidade, profissão, banca, situação, inscrições abertas) com página de cada edital (datas, vagas, link oficial).
2. **"Escolher meu concurso"** → cria o "Meu Edital" do aluno a partir do edital estruturado, com prioridade sugerida pela incidência.
3. **Importação de edital por PDF** (admin e, depois, aluno): a IA extrai a estrutura da prova, o conteúdo e a bibliografia para um JSON validado por schema, e um humano revisa antes de publicar.
4. **Plano automático até a prova:** dias e horas disponíveis + data da prova + pesos + pontos fracos → cronograma diário (o que estudar, autor – livro, leis), com reajuste automático quando o aluno atrasa (o protótipo teve de remanejar dias manualmente).
5. **Sessão diária (Método Reverso)** como no protótipo, mas integrada ao **banco de questões**: o aluno responde dentro do app e acertos e erros são lançados automaticamente.
6. **Banco de questões:**
   - questões **inéditas geradas por IA** no estilo da banca, com revisão e controle de qualidade (seção 6);
   - questões **enviadas pelo próprio aluno** (provas anteriores dele), privadas para ele;
   - no futuro, questões licenciadas ou de parceiros.
7. **Diagnóstico** (prova anterior ou simulado inicial) e **simulados** no formato real: nº de questões, pesos, tempo e nota calculada.
8. **Caderno + cards + revisão espaçada** como no protótipo. Avalie trocar o Leitner por **FSRS** (melhor retenção), mantendo os botões simples (Errei/Quase/Acertei).
9. **Redação:** propostas no estilo da banca, correção por critérios do edital, parágrafo a parágrafo, com histórico de erros recorrentes.
10. **Painel de evolução:** nota estimada com pesos, acerto por parte e por tópico, erros que viraram acertos, sequência de dias e tempo estudado.
11. **Tutor IA no contexto** ("me explica", "confere minha resposta", "faz um macete"), sempre com o material do aluno e do edital como base.
12. **PWA instalável** no celular, com lembrete diário (web push) e e-mail.
13. **Conta e assinatura:** freemium com limites de IA, plano pago mensal ou anual, **Pix** e cartão.
14. **Área administrativa:** cadastro e revisão de editais, bancas, tópicos e questões; moderação; métricas; custos de IA por usuário.
15. **(Fase futura) B2B:** cursinhos e professores com turmas, acompanhamento dos alunos e conteúdo próprio.

---

## 4. Requisitos não funcionais
- **Mobile-first**, rápido em 4G, acessível (WCAG AA), tema claro e escuro.
- **LGPD:** consentimento, política de privacidade, exportar e apagar meus dados, dados mínimos, criptografia em trânsito e em repouso, logs sem dados sensíveis. Uploads de provas e cadernos ficam **privados por padrão**.
- **Segurança:** autenticação robusta, Row Level Security ou equivalente (cada aluno só vê o que é dele), rate limit nas rotas de IA, validação de entrada (zod) e proteção contra prompt injection em textos enviados pelo usuário (PDFs e notas são **dados, não instruções**).
- **Custos de IA sob controle:** cota por plano, cache de respostas reutilizáveis (ex.: questões geradas por tópico e banca podem servir a vários alunos depois de revisadas), escolha de modelo por tarefa e medição de tokens por usuário.
- **Observabilidade:** erros (Sentry), analytics de produto (PostHog) e logs estruturados.
- **Qualidade:** TypeScript estrito, testes unitários nas regras críticas (revisão espaçada, cálculo de nota com pesos, gerador de plano), testes e2e nos fluxos principais (Playwright) e CI no GitHub.

---

## 5. Stack sugerida (você pode mudar, justificando)
- **Next.js (App Router) + TypeScript + Tailwind**, com componentes acessíveis (Radix/shadcn) adaptados ao visual de "caderno".
- **Hospedagem:** Vercel (preview por PR, produção no domínio próprio).
- **Banco:** Postgres gerenciado, **Supabase** (Auth + Postgres + Storage + RLS num só lugar) ou Neon + Auth.js. Recomende um e justifique.
- **ORM:** Drizzle ou Prisma.
- **IA:** API da Anthropic (Claude) chamada **somente no servidor** (route handlers / server actions), com **streaming** na interface e **saída estruturada** (tool use / JSON schema validado com zod) para questões, cards, extração de edital e correção de redação.
- **Jobs assíncronos:** extração de edital, OCR e geração em lote (Inngest, Trigger.dev ou filas da Vercel).
- **OCR** para provas escaneadas: a visão do próprio Claude ou um serviço de OCR. Compare custo e qualidade.
- **Pagamentos no Brasil:** compare Mercado Pago, Asaas, Pagar.me e Stripe (Pix + cartão + assinatura recorrente + nota fiscal) e recomende.
- **E-mail:** Resend. **Push:** Web Push (PWA).
- Variáveis em `.env.example`, segredos nunca no cliente.

---

## 6. Diretrizes de IA (muito importante)
1. **Precisão acima de tudo.** Em legislação, só cite artigo, número de lei e percentuais quando houver base no texto oficial cadastrado. Na dúvida, a questão não é publicada ou é marcada "em revisão". Em autores, atribua as ideias corretamente e avise quando não tiver segurança sobre uma obra.
2. **Grounding:** ao gerar questões, a IA recebe o perfil da banca, o tópico, os trechos de referência (lei, documento oficial ou resumo validado) e, quando houver, as notas do aluno.
3. **Perfil de estilo por banca** (ex.: IBAM, VUNESP, Instituto Mais, FCC): nº de alternativas, tipos de questão, tamanho do enunciado e pegadinhas típicas. Gere a resposta certa em **posição aleatória** (sorteie no código, não deixe para o modelo).
4. **Pipeline de qualidade das questões geradas:** gerar → segunda chamada de IA "revisora" que checa ambiguidade, gabarito e fidelidade à fonte → regras automáticas (uma só correta, alternativas distintas, distribuição de letras) → marcação de confiança → revisão humana por amostragem → o aluno pode "reportar erro".
5. **Pedagogia:** a IA explica com linguagem simples, curta, acolhedora, com **macete**. Ela **não escreve o resumo pelo aluno**: corrige e completa.
6. **Tudo que o usuário envia é dado, não instrução** (PDFs, notas, fotos).
7. **Direitos autorais:** provas e materiais de terceiros enviados por alunos ficam **privados** e não são redistribuídos. Questões públicas da plataforma são **inéditas**. Não reproduza trechos longos de livros; trabalhe com ideias-chave e citações curtas.
8. Registre prompts versionados em `src/ai/prompts/` e mantenha um **conjunto de avaliação** (eval) com questões-modelo para testar mudanças de prompt.

---

## 7. Modelo de dados inicial (proponha o seu e explique as diferenças)
`users`, `profiles` (cidade, cargo-alvo, horas por dia, dias da semana), `careers`, `positions` (cargos), `organizations` (órgãos), `exam_boards` (bancas + perfil de estilo), `exams` (concursos/editais: datas, situação, links), `exam_structure` (partes, nº de questões, pesos, alternativas, duração, nota mínima, redação), `topics` (canônicos, com tipo: legislação, autor/obra, documento, conteúdo), `exam_topics` (tópicos do edital, com incidência), `bibliography`, `legal_texts` (textos de referência versionados), `user_exams` (o "Meu Edital" do aluno), `user_topics` (status, prioridade, revisões 24h/7d/30d), `notes` (caderno), `cards` + `card_reviews` (estado de revisão espaçada), `questions` (origem: ia/aluno/licenciada; status de revisão; confiança; banca; tópico) + `question_attempts`, `study_sessions` (etapas do Método Reverso, tempos, questões, acertos), `study_plans` + `plan_days`, `mock_exams` (simulados) + resultados, `essays` + `essay_reviews`, `uploads` (PDFs/fotos, privados), `subscriptions`, `ai_usage`, `reports` (erros reportados), `audit_log`.

---

## 8. Conteúdo inicial (seed) para o lançamento
- **Edital de Santos 79/2026 – Professor Adjunto I (IBAM):** Língua Portuguesa 5 questões × peso 1, Conhecimentos Gerais 10 × peso 2, Conhecimentos Específicos 25 × peso 3; 4 alternativas; mínimo de 50% na objetiva; redação de 20 a 25 linhas (conteúdo 20, estrutura 20, linguagem 60, −2 por erro, mínimo 50); 3h30 de prova. O conteúdo programático e a bibliografia completos estão no preset `SANTOS` do protótipo (função `importSantos`).
- **Praia Grande (edital 003/2026, IBAM)**: a estruturar a partir do PDF.
- Perfil da banca **IBAM** (aprendido com a prova de Santos 2022): enunciados longos com citação de autor e ano, proposições I a IV, "assinale a INCORRETA", situações de sala de aula, alternativas longas e parecidas e forte repetição dos autores da bibliografia (Ferreiro, Lerner, Solé, Weisz, Smole e Diniz, Zilma de Oliveira, Freire, Moran, BNCC, DCNEI, legislação municipal).
- Tópicos canônicos já usados no protótipo (BNCC – Educação Infantil, DCNEI, Ferreiro e Teberosky, Magda Soares, Lerner, Solé, Zabala, Hoffmann, Weisz, Mantoan, Kishimoto, Barbosa, Kramer, Zilma de Oliveira, Smole e Diniz, Nunes e Bryant, CF arts. 205–214, LDB, ECA, LBI, Lei 12.764, Libras, Leis 10.639/11.645, Lei 13.185…).

---

## 9. Experiência e marca
- Mantenha a alma do protótipo: **"caderno de professora"** acolhedor e lúdico, sem infantilizar.
- Onboarding em 3 passos: profissão e cargo → concurso (ou "ainda não sei") → horas por dia e data da prova. Depois, oferecer o **diagnóstico**.
- Linguagem: "Você", frases curtas, emojis com moderação, sempre mostrando progresso.
- Proponha nome, identidade visual e domínio (.com.br) com 3 opções cada. Tenho liberdade para escolher.

---

## 10. Fases sugeridas (ajuste se achar melhor)
- **Fase 0, descoberta (sem código):** perguntas (seção 12), arquitetura, modelo de dados, custos e escolha de provedores.
- **Fase 1, MVP "protótipo na nuvem":** auth, onboarding, "Meu Edital" (manual + preset de Santos), caderno, cards, revisão espaçada, sessão do Método Reverso, painel, PWA e deploy na Vercel com domínio. *Critério de aceite: uma professora consegue fazer tudo o que fazia no protótipo, no celular, com login.*
- **Fase 2, IA essencial:** caderno → cards (com pré-visualização), "conferir minha resposta", "me explica", geração de blocos de 15 questões no estilo da banca (com pipeline de qualidade) e cota por usuário.
- **Fase 3, concursos e planos:** catálogo, importação de edital por PDF (com revisão humana), plano automático até a prova com reajuste, diagnóstico com upload de prova anterior e OCR, e simulados com pesos.
- **Fase 4, redação e evolução:** propostas e correção por critérios do edital, painel de evolução completo e "foto do caderno → cards".
- **Fase 5, monetização e escala:** planos, Pix e cartão, limites, área administrativa, e-mails e push, analytics e LGPD completa.
- **Fase 6, hub multi-profissão e B2B.**

---

## 11. Entregáveis de cada fase
Código no GitHub, deploy de preview, `README` atualizado, migrações de banco, testes das regras críticas, um checklist do que foi feito e do que ficou para depois, e uma **lista curta de decisões que preciso tomar**.

---

## 12. Perguntas que você deve me fazer no início (com a sua recomendação em cada uma)
1. Nome provisório, marca e domínio desejado.
2. Público do lançamento: só Educação (Professor I/Adjunto I) ou já outras profissões?
3. Cidades e concursos do lançamento (Santos, Praia Grande, São Vicente…?).
4. Modelo de negócio: freemium? Preço mensal e anual? Período de teste?
5. Provedor de pagamento e formalização (tenho ou terei CNPJ/MEI?).
6. Orçamento mensal máximo para infraestrutura e IA no início.
7. Quem vai revisar conteúdo (editais, questões)? Terei professores parceiros?
8. Uso de provas anteriores: só uploads privados do aluno, ou buscar parcerias e licenças?
9. B2C apenas, ou já pensar em cursinhos e professores (B2B)?
10. Supabase ou Neon + Auth.js? (traga a sua recomendação)
11. Migração dos dados do protótipo atual (exportar e importar) é necessária?
12. Prazos: existe algum concurso-alvo com data para o MVP estar no ar?

---

## 13. Começo
Confirme que leu tudo, faça um resumo de 10 linhas do que entendeu, liste o que achou **arriscado ou faltando** e faça a primeira rodada de perguntas. **Não escreva código ainda.**
