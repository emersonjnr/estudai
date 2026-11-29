# 008 — Simulado, cotas de IA e acesso cortesia

**Simulado** no formato do edital (nº de questões por parte, pesos, tempo proporcional e nota mínima), montado só com questões **aprovadas** do banco, dos tópicos do edital da pessoa, preferindo as da mesma banca e as ainda não vistas. Se o banco não tiver o suficiente, o simulado sai menor e avisa (mínimo de 5 questões). O **gabarito não vai ao navegador** durante a prova: o aluno nem consegue ler `questions.correct_index` (GRANT por coluna); a correção é no servidor, na entrega, e alimenta `question_attempts`.
- Assinante: simulados à vontade. Período grátis: **1 simulado final**, liberado na última semana antes da prova (ou a qualquer momento se não há data). Modo leitura: não faz.

**Cotas mensais de IA** (`src/domain/quota.ts`), contadas em `ai_usage` no mês de São Paulo:

| Plano | Conferir/explicar | Caderno → cards | Redação |
|---|---|---|---|
| Grátis | 100 | 5 | 2 |
| Essencial | 300 | — | — |
| Essencial + IA+ | 600 | 60 | 12 |

Toda IA pedida por aluno passa por `runUserTask` (plano + cota antes de gastar).

**Acesso cortesia:** o admin (e-mails em `ADMIN_EMAILS`) libera um plano para alguém até uma data, em `/admin/acessos`. Fica em `subscriptions` com `provider = 'CORTESIA'`, e a regra de acesso trata como assinatura paga. Revogar = data no passado.

**Revisão de questões:** `/admin/questoes` aprova ou rejeita as questões `em_revisao`. Só as aprovadas entram em simulado.

**Vários concursos (29/11/2026):** Essencial = 1 concurso por vez; Essencial + IA+ = até 3 ao mesmo tempo; período grátis = 3 (para experimentar). `user_exams.active` = na lista; `is_current` = aberto agora. O limite é conferido no banco (`max_active_exams()`, migração 0011). Trocar o concurso arquiva o anterior com tudo salvo. O catálogo é separado em abas: Inscrições abertas, Prova em breve, Previstos e Concluídos.
