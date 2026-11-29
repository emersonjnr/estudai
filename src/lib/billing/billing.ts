/**
 * Regras da assinatura (adaptado de lib/payments.ts do Influ; aqui o "efeito do pagamento" é RENOVAR o acesso).
 *
 * Regras que não podem ser quebradas:
 *  - Dinheiro em centavos; reais só ao falar com o Asaas.
 *  - Toda mudança de status é UPDATE condicional (... where status = esperado) → idempotência.
 *  - Nosso id é gerado ANTES de chamar o Asaas e vai no externalReference.
 *  - Webhook + polling juntos.
 *  - Sem ASAAS_API_KEY: modo simulado só fora de produção (BILLING_SIMULATE=1); nunca libera acesso de graça em produção.
 *
 * Usa o cliente com chave secreta: assinaturas e pagamentos só são escritos pelo servidor.
 */
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { asaas, asaasEnabled, AsaasError, DEAD_STATUSES, PAID_STATUSES, type AsaasPayment } from "./asaas";
import { validTaxId, onlyDigits } from "./br-docs";
import { PLANS, type PlanId } from "./plans";
import { extendPaidUntil } from "@/domain/access";
import { log } from "@/lib/log";

if (typeof window !== "undefined") throw new Error("billing é só para o servidor.");

export class BillingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BillingError";
  }
}

const SUB_REF = "estudai-sub:";
const reais = (cents: number) => Math.round(cents) / 100;
const cents = (r: number) => Math.round(r * 100);
const todaySP = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

export const simulateMode = () =>
  !asaasEnabled() && process.env.BILLING_SIMULATE === "1" && process.env.VERCEL_ENV !== "production";

function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function wrap<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AsaasError) {
      log.error("billing.asaas_error", { status: e.status }, e);
      throw new BillingError(e.status >= 500 ? e.message : `O provedor de pagamentos recusou: ${e.message}`);
    }
    throw e;
  }
}

// ---------------- Quem paga ----------------
export async function saveTaxId(userId: string, raw: string) {
  if (!validTaxId(raw)) throw new BillingError("CPF ou CNPJ inválido. Confira os números.");
  const { error } = await admin()
    .from("profiles")
    .update({ tax_id: onlyDigits(raw), asaas_customer_id: null }) // cliente será recriado com o documento novo
    .eq("user_id", userId);
  if (error) throw new BillingError("Não consegui salvar o documento agora.");
}

async function customerFor(userId: string): Promise<string> {
  const db = admin();
  const { data: p } = await db.from("profiles").select("tax_id, asaas_customer_id, display_name").eq("user_id", userId).single();
  if (!p?.tax_id) throw new BillingError("Informe o CPF ou CNPJ de quem vai pagar.");
  if (p.asaas_customer_id) return p.asaas_customer_id;
  const { data: u } = await db.auth.admin.getUserById(userId);
  const c = await wrap(() =>
    asaas.createCustomer({ name: p.display_name || "Aluno", cpfCnpj: p.tax_id, email: u.user?.email ?? "", externalReference: `user:${userId}` }),
  );
  await db.from("profiles").update({ asaas_customer_id: c.id }).eq("user_id", userId);
  return c.id;
}

// ---------------- Assinar ----------------
export async function startSubscription(userId: string, plan: PlanId) {
  const db = admin();
  const { data: open } = await db
    .from("subscriptions")
    .select("id, plan, status, provider_id")
    .eq("user_id", userId)
    .in("status", ["PENDENTE", "ATIVA", "ATRASADA"])
    .order("created_at", { ascending: false });

  const active = open?.find((s) => s.status === "ATIVA" || s.status === "ATRASADA");
  if (active) throw new BillingError("Você já tem uma assinatura ativa. Para trocar de plano, cancele a atual primeiro.");
  const pending = open?.find((s) => s.status === "PENDENTE" && s.plan === plan);
  if (pending) {
    await syncSubscription(pending.id);
    return pending.id;
  }
  // Pendente de outro plano: cancela antes de criar a nova.
  for (const s of open ?? []) await cancelSubscription(userId, s.id).catch(() => undefined);

  const id = randomUUID();
  const value = PLANS[plan].priceCents;

  if (simulateMode()) {
    await db.from("subscriptions").insert({ id, user_id: userId, plan, value_cents: value, provider_id: `sim_sub_${id}` });
    await db.from("payments").insert({
      user_id: userId,
      subscription_id: id,
      provider_id: `sim_pay_${id}`,
      value_cents: value,
      due_date: todaySP(),
      invoice_url: null,
    });
    log.info("billing.simulated_subscription", { user: userId, plan });
    return id;
  }
  if (!asaasEnabled()) throw new BillingError("Pagamentos ainda não estão ligados. Tente mais tarde.");

  const customer = await customerFor(userId);
  // Insere antes de chamar o Asaas: o id vai no externalReference.
  const ins = await db.from("subscriptions").insert({ id, user_id: userId, plan, value_cents: value });
  if (ins.error) throw new BillingError("Não consegui iniciar a assinatura agora.");
  try {
    const sub = await wrap(() =>
      asaas.createSubscription({
        customer,
        value: reais(value),
        nextDueDate: todaySP(),
        description: `Caderno de Estudos – plano ${PLANS[plan].name} (mensal)`,
        externalReference: SUB_REF + id,
      }),
    );
    await db.from("subscriptions").update({ provider_id: sub.id }).eq("id", id);
  } catch (e) {
    await db.from("subscriptions").update({ status: "CANCELADA", canceled_at: new Date().toISOString() }).eq("id", id);
    throw e;
  }
  log.info("billing.subscription_created", { user: userId, plan });
  await syncSubscription(id);
  return id;
}

/** Guarda/atualiza uma cobrança do Asaas e tenta o QR Pix (falhar no QR não quebra). */
async function upsertPayment(subRow: { id: string; user_id: string }, p: AsaasPayment) {
  const db = admin();
  const { data: row } = await db
    .from("payments")
    .upsert(
      {
        user_id: subRow.user_id,
        subscription_id: subRow.id,
        provider_id: p.id,
        value_cents: cents(p.value),
        due_date: p.dueDate,
        invoice_url: p.invoiceUrl,
      },
      { onConflict: "provider_id", ignoreDuplicates: false },
    )
    .select("id, status, pix_image")
    .single();
  if (!row) return null;
  if (!row.pix_image && row.status === "PENDENTE") {
    try {
      const qr = await asaas.pixQrCode(p.id);
      await db.from("payments").update({ pix_image: qr.encodedImage, pix_payload: qr.payload }).eq("id", row.id);
    } catch (e) {
      log.warn("billing.pix_qr_unavailable", { payment: p.id }, e); // ex.: conta sem chave Pix; a tela mostra o link
    }
  }
  if (PAID_STATUSES.has(p.status)) await markPaid(row.id);
  else if (DEAD_STATUSES[p.status]) await markDead(row.id, DEAD_STATUSES[p.status]);
  return row.id;
}

/** Polling: no máximo 1 consulta a cada 8 s por assinatura. */
export async function syncSubscription(subscriptionId: string) {
  const db = admin();
  const { data: sub } = await db.from("subscriptions").select("id, user_id, provider_id, status").eq("id", subscriptionId).single();
  if (!sub?.provider_id || sub.provider_id.startsWith("sim_") || sub.status === "CANCELADA") return;
  const cutoff = new Date(Date.now() - 8000).toISOString();
  const { data: recent } = await db.from("payments").select("id").eq("subscription_id", sub.id).gt("checked_at", cutoff).limit(1);
  if (recent?.length) return;
  try {
    const list = await asaas.subscriptionPayments(sub.provider_id);
    for (const p of list.data ?? []) await upsertPayment(sub, p);
    await db.from("payments").update({ checked_at: new Date().toISOString() }).eq("subscription_id", sub.id);
  } catch (e) {
    log.warn("billing.sync_failed", { sub: sub.id }, e);
  }
}

export async function syncUser(userId: string) {
  const { data } = await admin()
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .in("status", ["PENDENTE", "ATRASADA", "ATIVA"])
    .limit(3);
  for (const s of data ?? []) await syncSubscription(s.id);
}

// ---------------- Efeito do pagamento ----------------
/** Idempotente: só a 1ª confirmação renova o acesso. */
export async function markPaid(paymentRowId: string) {
  const db = admin();
  const { data: pay } = await db
    .from("payments")
    .update({ status: "PAGO", paid_at: new Date().toISOString() })
    .eq("id", paymentRowId)
    .neq("status", "PAGO")
    .select("id, user_id, subscription_id, due_date, value_cents")
    .maybeSingle();
  if (!pay) return false;
  if (pay.subscription_id) {
    const { data: sub } = await db.from("subscriptions").select("paid_until, status").eq("id", pay.subscription_id).single();
    const paidUntil = extendPaidUntil(pay.due_date ?? todaySP(), sub?.paid_until ?? null);
    await db
      .from("subscriptions")
      .update({ status: sub?.status === "CANCELADA" ? "CANCELADA" : "ATIVA", paid_until: paidUntil })
      .eq("id", pay.subscription_id);
  }
  log.info("billing.paid", { user: pay.user_id, cents: pay.value_cents });
  return true;
}

export async function markDead(paymentRowId: string, status: "VENCIDO" | "ESTORNADO" | "CANCELADO") {
  const db = admin();
  const { data: pay } = await db
    .from("payments")
    .update({ status })
    .eq("id", paymentRowId)
    .eq("status", "PENDENTE")
    .select("subscription_id")
    .maybeSingle();
  if (pay?.subscription_id && status === "VENCIDO") {
    await db.from("subscriptions").update({ status: "ATRASADA" }).eq("id", pay.subscription_id).eq("status", "ATIVA");
  }
}

/** Só no modo simulado: confirma a cobrança como se tivesse sido paga. */
export async function simulatePay(userId: string, paymentRowId: string) {
  if (!simulateMode()) throw new BillingError("Simulação desligada.");
  const { data } = await admin().from("payments").select("id").eq("id", paymentRowId).eq("user_id", userId).maybeSingle();
  if (!data) throw new BillingError("Cobrança não encontrada.");
  await markPaid(data.id);
}

// ---------------- Cancelar ----------------
export async function cancelSubscription(userId: string, subscriptionId: string) {
  const db = admin();
  const { data: sub } = await db
    .from("subscriptions")
    .select("id, provider_id, status")
    .eq("id", subscriptionId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!sub || sub.status === "CANCELADA") return;
  if (sub.provider_id && !sub.provider_id.startsWith("sim_")) await wrap(() => asaas.deleteSubscription(sub.provider_id!));
  await db
    .from("subscriptions")
    .update({ status: "CANCELADA", canceled_at: new Date().toISOString() })
    .eq("id", sub.id)
    .neq("status", "CANCELADA");
  await db.from("payments").update({ status: "CANCELADO" }).eq("subscription_id", sub.id).eq("status", "PENDENTE");
  log.info("billing.canceled", { user: userId });
}

// ---------------- Webhook ----------------
type WebhookBody = {
  id?: string;
  event?: string;
  payment?: AsaasPayment;
  subscription?: { id: string; status?: string; externalReference?: string | null };
};

export async function handleWebhook(body: WebhookBody): Promise<string> {
  if (!body.event) return "ignorado";
  const db = admin();
  if (body.id) {
    const ins = await db.from("provider_events").insert({ id: body.id, event: body.event }).select("id");
    if (ins.error?.code === "23505") return "repetido";
    if (ins.error) throw new Error(`provider_events: ${ins.error.message}`);
  }

  if (body.payment) {
    const p = body.payment;
    const { data: row } = await db.from("payments").select("id, status, subscription_id").eq("provider_id", p.id).maybeSingle();
    if (!row && p.subscription) {
      const { data: sub } = await db.from("subscriptions").select("id, user_id").eq("provider_id", p.subscription).maybeSingle();
      if (!sub) return "assinatura desconhecida";
      await upsertPayment(sub, p); // já aplica pago/vencido conforme o status
      return "registrada";
    }
    if (!row) return "cobrança desconhecida";
    if (PAID_STATUSES.has(p.status) || body.event === "PAYMENT_RECEIVED" || body.event === "PAYMENT_CONFIRMED") {
      await markPaid(row.id);
      return "pago";
    }
    if (["PAYMENT_REFUNDED", "PAYMENT_CHARGEBACK_REQUESTED", "PAYMENT_CHARGEBACK_DISPUTE"].includes(body.event) && row.status === "PAGO") {
      await db.from("payments").update({ status: "ESTORNADO" }).eq("id", row.id);
      // Não corta o acesso automaticamente: o admin decide (pode ser engano do banco).
      log.error("billing.refund_or_chargeback", { payment: p.id, event: body.event });
      return "estorno";
    }
    if (DEAD_STATUSES[p.status]) {
      await markDead(row.id, DEAD_STATUSES[p.status]);
      return "encerrada";
    }
    return "ok";
  }

  if (body.subscription) {
    const s = body.subscription;
    if (body.event === "SUBSCRIPTION_DELETED" || body.event === "SUBSCRIPTION_INACTIVATED") {
      await db
        .from("subscriptions")
        .update({ status: "CANCELADA", canceled_at: new Date().toISOString() })
        .eq("provider_id", s.id)
        .neq("status", "CANCELADA");
      return "assinatura encerrada";
    }
    return "ok";
  }
  return "ignorado";
}
