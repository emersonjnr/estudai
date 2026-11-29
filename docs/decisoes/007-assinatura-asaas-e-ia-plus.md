# 007 — Assinatura mensal no Asaas, período grátis e IA+

**Contexto:** o produto vira SaaS. O dono já tem uma integração Asaas em produção (projeto Influ: cobrança avulsa, carteira, saque) e definiu: 30 dias grátis, depois R$ 29,99/mês, com um extra de IA de R$ 9,99.

**Decisão:**
- **Asaas Assinaturas** (`POST /v3/subscriptions`, `cycle MONTHLY`, `billingType UNDEFINED`). Do Influ reaproveitamos o cliente HTTP, a validação de CPF/CNPJ, o webhook com token em tempo constante e idempotência (`provider_events`), o polling de reserva e as regras de UPDATE condicional. **Sem carteira e sem saque**: o efeito do pagamento é **estender `paid_until` em 1 mês**.
- **Planos:** Essencial R$ 29,99 e Essencial + IA+ R$ 39,98, numa única assinatura (sem duas cobranças por mês).
- **IA no Essencial:** conferir resposta e "me explica" ficam **no plano básico**. São baratos (GPT-6 Luna, centavos por aluno por mês) e fazem parte do método. **IA+** cobre o que custa caro: correção de redação (Sonnet), caderno → cards e foto do caderno → cards, questões e simulados extras. O IA+ terá cota mensal para não dar prejuízo.
- **Acesso:** regra pura em `src/domain/access.ts` (testada). Grátis = tudo. Sem plano = modo leitura: vê e baixa os próprios dados; apagar continua liberado.
- O aluno **não escreve** em `subscriptions`/`payments` nem em `trial_ends_at` (só o servidor). O teste `smoke:billing` pegou e fechou uma brecha de GRANT na tabela de perfis.

**Alternativas:** cobrança avulsa mensal (como o Influ), que exigiria cron para gerar cobranças; duas assinaturas separadas para o IA+, com cobrança dupla e confusa para o público.

**Consequências:** trocar de plano = cancelar e assinar de novo (o Asaas não foi verificado para troca de valor com cobrança pendente). Próximo: cota do IA+ e painel admin de pagamentos.
