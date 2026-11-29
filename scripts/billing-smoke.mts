/**
 * Teste de ponta a ponta da assinatura contra o Supabase real (sem chamar o Asaas):
 * simula os avisos que o Asaas manda e confere banco, idempotência, acesso e RLS.
 * Cria um aluno temporário e APAGA no final.
 *
 *   npm run smoke:billing
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
process.env.ASAAS_API_KEY = ""; // garante que nada vai para o Asaas de verdade

const { handleWebhook } = await import("../src/lib/billing/billing");
const { computeAccess } = await import("../src/domain/access");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};

const email = `smoke-billing-${Date.now()}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created, error: cErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (cErr) throw cErr;
const uid = created.user.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });

const access = async () => {
  const [{ data: p }, { data: s }] = await Promise.all([
    user.from("profiles").select("trial_ends_at").eq("user_id", uid).single(),
    user.from("subscriptions").select("plan, status, paid_until"),
  ]);
  return computeAccess(p?.trial_ends_at ?? null, (s ?? []) as never);
};

try {
  const a0 = await access();
  check("cadastro novo ganha 30 dias grátis", a0.level === "gratis" && a0.trialDaysLeft >= 29, `${a0.level}, ${a0.trialDaysLeft} dias`);

  const tamper = await user.from("profiles").update({ trial_ends_at: "2099-01-01" }).eq("user_id", uid).select("trial_ends_at");
  check("aluno NÃO consegue esticar o próprio período grátis", !!tamper.error, tamper.error?.message ?? "alterou!");

  const forge = await user.from("subscriptions").insert({ user_id: uid, plan: "essencial_ia", status: "ATIVA", value_cents: 1, paid_until: "2099-01-01" });
  check("aluno NÃO consegue criar assinatura falsa", !!forge.error, forge.error?.message ?? "criou!");

  // Fim do período grátis
  await admin.from("profiles").update({ trial_ends_at: new Date(Date.now() - 86_400_000).toISOString() }).eq("user_id", uid);
  check("grátis vencido sem assinatura → modo leitura", (await access()).level === "leitura");

  // Assinatura criada (como o startSubscription faria após o Asaas responder)
  const subId = randomUUID();
  const subProv = `sub_smoke_${Date.now()}`;
  await admin.from("subscriptions").insert({ id: subId, user_id: uid, plan: "essencial_ia", value_cents: 3998, provider_id: subProv });
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const pay = { id: `pay_smoke_${Date.now()}`, status: "PENDING", value: 39.98, billingType: "UNDEFINED", invoiceUrl: "https://example.com/i", dueDate: today, subscription: subProv };

  const r1 = await handleWebhook({ id: `evt_${randomUUID()}`, event: "PAYMENT_CREATED", payment: pay });
  check("PAYMENT_CREATED registra a cobrança da assinatura", r1 === "registrada", r1);
  check("cobrança pendente não libera acesso", (await access()).level === "leitura");

  const evtPaid = `evt_${randomUUID()}`;
  const r2 = await handleWebhook({ id: evtPaid, event: "PAYMENT_RECEIVED", payment: { ...pay, status: "RECEIVED" } });
  const a2 = await access();
  check("PAYMENT_RECEIVED libera o plano com IA+", r2 === "pago" && a2.level === "essencial_ia" && a2.can.ia_plus, `${r2}, ${a2.level}, até ${a2.paidUntil}`);

  const r3 = await handleWebhook({ id: evtPaid, event: "PAYMENT_RECEIVED", payment: { ...pay, status: "RECEIVED" } });
  const { data: s3 } = await admin.from("subscriptions").select("paid_until").eq("id", subId).single();
  check("mesmo aviso 2× é processado 1× (não estica o acesso de novo)", r3 === "repetido" && s3?.paid_until === a2.paidUntil, `${r3}, ${s3?.paid_until}`);

  const r3b = await handleWebhook({ id: `evt_${randomUUID()}`, event: "PAYMENT_CONFIRMED", payment: { ...pay, status: "CONFIRMED" } });
  const { data: s3b } = await admin.from("subscriptions").select("paid_until").eq("id", subId).single();
  check("confirmação duplicada com outro evento também não estica", s3b?.paid_until === a2.paidUntil, `${r3b}, ${s3b?.paid_until}`);

  // Mês seguinte vence sem pagar
  const pay2 = { ...pay, id: `pay_smoke2_${Date.now()}`, status: "OVERDUE", dueDate: a2.paidUntil! };
  await handleWebhook({ id: `evt_${randomUUID()}`, event: "PAYMENT_CREATED", payment: { ...pay2, status: "PENDING" } });
  const r4 = await handleWebhook({ id: `evt_${randomUUID()}`, event: "PAYMENT_OVERDUE", payment: pay2 });
  const { data: s4 } = await admin.from("subscriptions").select("status").eq("id", subId).single();
  check("PAYMENT_OVERDUE marca a assinatura como ATRASADA", r4 === "encerrada" && s4?.status === "ATRASADA", `${r4}, ${s4?.status}`);

  const r5 = await handleWebhook({ id: `evt_${randomUUID()}`, event: "SUBSCRIPTION_DELETED", subscription: { id: subProv } });
  const { data: s5 } = await admin.from("subscriptions").select("status").eq("id", subId).single();
  const a5 = await access();
  check("SUBSCRIPTION_DELETED cancela, mas o acesso pago continua até o fim", s5?.status === "CANCELADA" && a5.level === "essencial_ia", `${r5}, ${s5?.status}, ${a5.level}`);

  const r6 = await handleWebhook({ id: `evt_${randomUUID()}`, event: "PAYMENT_RECEIVED", payment: { ...pay, id: "pay_de_outro_sistema", subscription: null } });
  check("cobrança desconhecida não quebra (200 para o Asaas)", r6 === "cobrança desconhecida", r6);

  const { data: mine } = await user.from("payments").select("id");
  check("aluno vê as próprias cobranças", (mine?.length ?? 0) === 2, `${mine?.length}`);
} catch (e) {
  failures++;
  console.log("✗ erro inesperado:", (e as Error).message);
} finally {
  await admin.auth.admin.deleteUser(uid);
  console.log("(aluno temporário apagado)");
}
console.log(failures ? `\n${failures} FALHA(S)` : "\nTUDO OK");
process.exit(failures ? 1 : 0);
