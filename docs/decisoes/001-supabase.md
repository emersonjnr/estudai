# 001 — Supabase como banco, autenticação e arquivos

**Contexto:** precisamos de Postgres, login, armazenamento privado de PDFs e fotos e isolamento total entre alunos, com equipe de uma pessoa e orçamento baixo.

**Decisão:** Supabase (Auth + Postgres + Storage + RLS), acessado com **`supabase-js`** (cliente do usuário, que respeita a RLS). Esquema e policies ficam em SQL versionado em `supabase/migrations/`, aplicado com a Supabase CLI.

**Revisão em 29/11/2026: sem Drizzle.** O Drizzle conecta direto no Postgres com um papel que **ignora a RLS**. Para dados de aluno, isso tiraria a principal barreira de segurança. O cliente com chave secreta (`createAdminClient`) fica restrito a jobs e admin.

**Alternativas:** Neon + Auth.js + S3/R2. É mais flexível, mas são três serviços para integrar e o isolamento fica na aplicação, sem RLS nativa no fluxo de auth.

**Consequências:** o MVP sai mais rápido e tem plano grátis no início. Ficamos com algum acoplamento ao Supabase Auth; mitigado por ser Postgres padrão, o que permite migrar o banco depois.
