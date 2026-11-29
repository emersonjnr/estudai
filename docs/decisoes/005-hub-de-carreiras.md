# 005 — Hub de carreiras desde a tela de entrada

**Contexto:** o lançamento é só para professores, mas o produto é um hub para várias carreiras. O dono do produto quer que isso fique claro desde a primeira tela. A próxima carreira é a **bancária (Banco do Brasil – Escriturário)**: o dono estuda para esse concurso e vai usar a plataforma.

**Decisão:**
- A tela `/entrar` mostra todas as carreiras em cards. Só **Professores** fica ativo; as demais aparecem apagadas, com o selo "Em desenvolvimento" (Bancários) ou "Em breve".
- A lista fica em `src/content/careers.ts` (tela pública, sem banco) e espelhada na tabela `careers` (migração 0003, colunas `active`/`status`), com os mesmos slugs.
- Liberar uma carreira = mudar o status nos dois lugares. O método (edital → plano → Método Reverso → cards) é o mesmo para todas.

**Consequências:** o modelo de dados já é agnóstico de carreira (ADR/arquitetura §3). Para Bancários faltam: edital estruturado do BB, perfil da banca organizadora e base de provas anteriores da banca, seguindo o mesmo pipeline da ADR 004.
