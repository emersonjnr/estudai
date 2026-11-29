# Pagamentos com o Asaas: como ligar

Modelo: **30 dias grátis** a partir do cadastro → assinatura mensal **Essencial (R$ 29,99)** ou **Essencial + IA+ (R$ 39,98)**.
A pessoa paga com Pix, boleto ou cartão (`billingType UNDEFINED`). Cada mensalidade paga estende o acesso por 1 mês.
Atrasou: 3 dias de tolerância. Cancelou: o acesso continua até o fim do que já pagou. Sem plano: **modo leitura** (vê e baixa os próprios dados).

## 1. Variáveis (Vercel → Settings → Environment Variables, e `.env.local`)
| Variável | Valor |
|---|---|
| `ASAAS_API_KEY` | Sandbox: `$aact_hmlg_...` · Produção: `$aact_prod_...` (Asaas → Integrações → Chave de API) |
| `ASAAS_ENV` | `sandbox` ou `production` |
| `ASAAS_WEBHOOK_TOKEN` | Senha longa inventada (ex.: `openssl rand -hex 24`). A **mesma** vai no painel do Asaas. |
| `BILLING_SIMULATE` | `1` só no seu computador, para testar sem Asaas (desligado em produção). |

## 2. Painel do Asaas
1. **Integrações → Webhooks → Adicionar**:
   - URL: `https://SEU-SITE/api/webhooks/asaas`
   - API v3, seu e-mail, **Token de autenticação** = `ASAAS_WEBHOOK_TOKEN`
   - Envio **sequencial**; eventos de **Cobranças** e de **Assinaturas**; ativar.
   - Conferir: abrir `https://SEU-SITE/api/webhooks/asaas` no navegador deve mostrar `tokenConfigurado: true`.
2. **Conta → Chave Pix**: cadastre uma chave Pix na conta. Sem ela, o QR Code não aparece (o link de pagamento continua funcionando).
3. **Produção**: troque a chave e `ASAAS_ENV=production`, faça redeploy e refaça o passo 1 em asaas.com (o sandbox é outro painel).

## 3. Testar no sandbox
- Assine em `/assinatura` → aparece a cobrança com QR/copia e cola e o link.
- No painel sandbox do Asaas, abra a cobrança e use **"Confirmar pagamento"** → em segundos o plano fica ativo (webhook), ou na próxima atualização da página (polling).
- `npm run smoke:billing` testa as regras (pago, repetido, atraso, cancelamento, RLS) contra o banco, sem chamar o Asaas.

## 4. Onde olhar quando algo falha
Logs da Vercel, filtrando por `billing.`:
- `billing.webhook_unauthorized`: o token do Asaas e o `ASAAS_WEBHOOK_TOKEN` estão diferentes.
- `billing.pix_qr_unavailable`: a conta está sem chave Pix.
- `billing.refund_or_chargeback`: estorno ou contestação. O acesso **não** é cortado sozinho; decida manualmente.

## 5. Fiscal
O dinheiro entra na conta da plataforma (CPF/CNPJ do dono). Fale com o contador sobre nota fiscal e enquadramento (MEI tem limite de faturamento).
