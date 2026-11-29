# 009 — API das Questões: avaliada em 29/11/2026, não adotada para professores (por enquanto)

**Contexto:** o Método Reverso começa por questões reais. Avaliamos a apidasquestoes.com.br (teste grátis: 5.000 questões, 500/dia; planos pagos por volume de requisições).

**Licença (texto de 5/9/2026, cláusulas 2–7):**
- Pode: exibir aos alunos do app pago, processar com IA para o aluno, cache técnico de até **30 dias**, guardar só o **id** das questões respondidas.
- Não pode: base própria, espelho ou derivada (total ou parcial), **inclusive questões que uma IA gerar a partir delas**; conteúdo depois de cancelar (apagar em 15 dias); extração em lote. O uso é **monitorado** (questões distintas acessadas).
- Violação: rescisão imediata, multa de 12 mensalidades, perdas e danos.
- **Decisão: cumprir a licença.** Nada de guardar o acervo além de 30 dias nem gerar questões "derivadas" para guardar.

**Cobertura medida (consultas de 1 questão; 9 questões gastas da cota):**

| Recorte | Questões |
|---|---|
| Acervo total | 137.405 (473 bancas) |
| IBAM (todas as matérias) | 309, quase só Informática e Direito Constitucional |
| Pedagogia (todas as bancas) | 49 (IBAM 0, FGV 0, VUNESP 2) |
| Direito Educacional | 2 |
| ECA | 5 |
| Libras e Inclusão | 1 |
| VUNESP / FGV / CESGRANRIO (todas as matérias) | 8.991 / 24.363 / 1.975 |

**Decisão:** para **professores**, a API não cobre o que cai (pedagogia, autores, legislação educacional, IBAM): não assinar agora. O banco de professores continua sendo nosso: questões inéditas geradas por IA a partir das **nossas** referências (leis oficiais, resumos validados), revisadas no admin, mais a base regional interna.

**Reavaliar quando:** abrir **Bancários** (CESGRANRIO, Conhecimentos Bancários, Matemática Financeira) ou **Administrativo** (Português, Constitucional, Informática), onde o acervo é forte. Arquitetura prevista: busca sob demanda, cache de 30 dias com expiração automática, só ids no histórico do aluno.
