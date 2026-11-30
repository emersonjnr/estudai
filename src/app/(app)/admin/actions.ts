"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { log } from "@/lib/log";

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string };

// ---------- Revisão de questões ----------
export async function reviewQuestion(questionId: string, decision: "aprovada" | "rejeitada"): Promise<AdminResult> {
  if (!z.uuid().safeParse(questionId).success || !["aprovada", "rejeitada"].includes(decision)) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  const { error } = await db
    .from("questions")
    .update({ status: decision, reviewed_by: userId, reviewed_at: new Date().toISOString() })
    .eq("id", questionId)
    .eq("status", "em_revisao");
  if (error) {
    log.error("admin.review_failed", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui salvar." };
  }
  log.info("admin.reviewed", { user: userId, decision });
  revalidatePath("/admin/questoes");
  return { ok: true };
}

// ---------- Acesso cortesia ----------
const grantSchema = z.object({
  email: z.email(),
  plan: z.enum(["essencial", "essencial_ia"]),
  until: z.iso.date(),
  note: z.string().trim().max(200).optional(),
});

export async function grantAccess(_prev: AdminResult | null, form: FormData): Promise<AdminResult> {
  const v = grantSchema.safeParse({
    email: String(form.get("email") ?? "")
      .trim()
      .toLowerCase(),
    plan: form.get("plan"),
    until: form.get("until"),
    note: form.get("note") || undefined,
  });
  if (!v.success) return { ok: false, message: "Confira e-mail, plano e data." };
  const { db, userId } = await requireAdmin();

  // Procura a pessoa pelo e-mail (ela precisa ter entrado no app pelo menos uma vez).
  let target: string | null = null;
  for (let page = 1; page <= 20 && !target; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
    target = data.users.find((u) => u.email?.toLowerCase() === v.data.email)?.id ?? null;
    if (data.users.length < 200) break;
  }
  if (!target) return { ok: false, message: "Ninguém com esse e-mail entrou no app ainda. Peça para a pessoa entrar uma vez e tente de novo." };

  const { error } = await db.from("subscriptions").insert({
    user_id: target,
    plan: v.data.plan,
    status: "ATIVA",
    provider: "CORTESIA",
    value_cents: 0,
    paid_until: v.data.until,
    note: v.data.note ?? null,
    granted_by: userId,
  });
  if (error) {
    log.error("admin.grant_failed", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui liberar agora." };
  }
  log.info("admin.granted", { user: userId, target, plan: v.data.plan });
  revalidatePath("/admin/acessos");
  return { ok: true, message: "Acesso liberado ✅" };
}

export async function revokeAccess(subscriptionId: string): Promise<AdminResult> {
  if (!z.uuid().safeParse(subscriptionId).success) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  // Cortesia revogada: data no passado além da tolerância (a regra de acesso deixa de considerar).
  const expired = new Date(Date.parse(today) - 86_400_000 * 4).toISOString().slice(0, 10); // passa da tolerância de 3 dias
  const { error } = await db
    .from("subscriptions")
    .update({ status: "CANCELADA", canceled_at: new Date().toISOString(), paid_until: expired })
    .eq("id", subscriptionId)
    .eq("provider", "CORTESIA");
  if (error) return { ok: false, message: "Não consegui revogar." };
  log.info("admin.revoked", { user: userId });
  revalidatePath("/admin/acessos");
  return { ok: true, message: "Acesso revogado." };
}
