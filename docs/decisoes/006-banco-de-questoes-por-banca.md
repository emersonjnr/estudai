# 006 — Banco de questões organizado por banca

**Contexto:** queremos acumular, ao longo do tempo, um acervo por banca (IBAM, VUNESP, FGV…) que melhore a geração, a incidência e os simulados.

**Decisão:** toda questão fica ligada a uma banca, em duas tabelas:
- `source_questions` — questões REAIS de provas anteriores (via `source_exams.board_id`). Uso interno: estilo, incidência e avaliação. Nunca vão para o aluno.
- `questions` — questões INÉDITAS (origem `ia` exige `board_id`), com modelo, versão do prompt, trecho da fonte, resultado das checagens e hash para não duplicar.

Fluxo: `corpus:download` (grátis) → `corpus:extract` (PDF, pago, só com `AI_ALLOW_PAID=1`) → `questions:generate` (grátis no Groq em dev) → revisão humana → `aprovada`. A visão `question_bank_by_board` mostra o tamanho do acervo de cada banca.

**Consequências:** geração só com texto de referência (`referencias/`). Questão nunca vai para aluno sem revisão humana. Quando houver muitas questões aprovadas, ativamos o treino com questões do banco e os simulados.
