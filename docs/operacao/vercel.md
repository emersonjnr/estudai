# Vercel: limites e economia de deploys

- **Plano Hobby (grátis):** até 100 deploys por dia e 32 por hora. É **só para uso não comercial**: quando o app começar a cobrar assinaturas, é preciso passar para o **Pro** (US$ 20/mês por pessoa da equipe). Confira em https://vercel.com/docs/limits.
- **Como economizamos:**
  - `vercel.json` → `ignoreCommand`: a Vercel **pula o build** quando o commit não muda o site (só `docs/`, `supabase/`, `scripts/`, `referencias/`…).
  - Um PR = 1 deploy de preview + 1 de produção no merge. Commits ficam locais até o PR ficar pronto (um push só).
  - Lint, tipos, testes e build rodam no GitHub Actions (CI) antes, então a Vercel só recebe o que já passou.
