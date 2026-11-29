# Login por e-mail: configuração no Supabase

O login manda **um código de 6 números** e também um link. O código funciona em qualquer navegador. O link pode falhar no celular quando abre no navegador interno do app do Gmail.

## 1. Envio pelo Gmail do projeto (enquanto não há domínio)
O envio embutido do Supabase manda só uns 2 e-mails por hora (erro "Muitos pedidos seguidos").

1. Na conta Google do projeto, ative a **Verificação em duas etapas**.
2. Crie uma **Senha de app** em myaccount.google.com → Segurança → Senhas de app. Nome: "Supabase". Copie os 16 caracteres.
3. Supabase → **Authentication → Emails → SMTP Settings** → *Enable custom SMTP*:
   - Sender email: o Gmail do projeto
   - Sender name: `Caderno de Estudos`
   - Host: `smtp.gmail.com` · Port: `465`
   - Username: o Gmail do projeto · Password: a senha de app
4. Supabase → **Authentication → Rate Limits** → "Rate limit for sending emails": `60` por hora.

O Gmail aguenta uns 500 e-mails por dia. Com o domínio, trocamos para o Resend (`contato@<dominio>`), que entrega melhor.

## 2. Templates com o código
Supabase → **Authentication → Emails → Templates**. Faça a mesma coisa em **Magic Link** e em **Confirm signup**. O primeiro acesso de uma pessoa usa o *Confirm signup*.

**Assunto:** `Seu código para entrar: {{ .Token }}`

**Corpo:**
```html
<h2>Seu código é: {{ .Token }}</h2>
<p>Digite esse código na tela de entrada do Caderno de Estudos. Ele vale por 1 hora.</p>
<p>Se preferir, toque no link abaixo, mas abra no mesmo navegador em que pediu o código:</p>
<p><a href="{{ .ConfirmationURL }}">Entrar no Caderno de Estudos</a></p>
<p style="color:#777">Não foi você? Pode ignorar este e-mail.</p>
```

## 3. Conferir
- Peça o código com um e-mail que não seja da equipe. Ele deve chegar em menos de 1 minuto (olhe o spam na primeira vez).
- Falhas aparecem nos logs da Vercel como `auth.send_failed` e `auth.code_failed`, com status e código do erro, sem o e-mail da pessoa.
