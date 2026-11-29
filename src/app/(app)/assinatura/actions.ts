"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { BillingError, cancelSubscription, saveTaxId, simulatePay, startSubscription } from "@/lib/billing/billing";
import { log } from "@/lib/log";

export type BillingResult = { ok: true; message?: string } | { ok: false; message: string };

async function run(event: string, fn: (userId: string) => Promise<unknown>, okMsg?: string): Promise<BillingResult> {
  const { userId } = await requireUser();
  try {
    await fn(userId);
    revalidatePath("/assinatura");
    return { ok: true, message: okMsg };
  } catch (e) {
    if (e instanceof BillingError) return { ok: false, message: e.message };
    log.error(event, { user: userId }, e);
    return { ok: false, message: "Não consegui concluir agora. Já registramos o problema; tente de novo em instantes." };
  }
}

export async function saveTaxIdAction(_prev: BillingResult | null, form: FormData): Promise<BillingResult> {
  const raw = String(form.get("taxId") ?? "");
  return run("billing.save_tax_id", (uid) => saveTaxId(uid, raw), "Documento salvo.");
}

export async function subscribeAction(plan: string): Promise<BillingResult> {
  const p = z.enum(["essencial", "essencial_ia"]).safeParse(plan);
  if (!p.success) return { ok: false, message: "Escolha um plano." };
  return run("billing.subscribe", (uid) => startSubscription(uid, p.data));
}

export async function cancelAction(subscriptionId: string): Promise<BillingResult> {
  if (!z.uuid().safeParse(subscriptionId).success) return { ok: false, message: "Assinatura não encontrada." };
  return run("billing.cancel", (uid) => cancelSubscription(uid, subscriptionId), "Assinatura cancelada. Seu acesso continua até o fim do período pago.");
}

export async function simulatePayAction(paymentId: string): Promise<BillingResult> {
  if (!z.uuid().safeParse(paymentId).success) return { ok: false, message: "Cobrança não encontrada." };
  return run("billing.simulate", (uid) => simulatePay(uid, paymentId), "Pagamento simulado ✅");
}
