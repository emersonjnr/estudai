"use server";

import { redirect } from "next/navigation";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { createClient, requireUser } from "@/lib/supabase/server";
import { cancelSubscription } from "@/lib/billing/billing";
import { log } from "@/lib/log";

/** Sair: encerra a sessão neste aparelho. */
export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}

export type DeleteResult = { ok: false; message: string } | null;

/**
 * Excluir conta (LGPD): cancela assinatura no Asaas, apaga arquivos e a conta.
 * As tabelas do aluno têm ON DELETE CASCADE: edital, caderno, cards, sessões, simulados, avisos somem juntos.
 * O registro de uso de IA fica anônimo (ON DELETE SET NULL), só para custo agregado.
 */
export async function deleteAccountAction(_prev: DeleteResult, form: FormData): Promise<DeleteResult> {
  if (String(form.get("confirm") ?? "").trim().toUpperCase() !== "EXCLUIR") {
    return { ok: false, message: 'Para confirmar, digite EXCLUIR no campo.' };
  }
  const { userId } = await requireUser();
  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

  // 1. Para de cobrar antes de apagar.
  const { data: subs } = await admin.from("subscriptions").select("id, provider, status").eq("user_id", userId).neq("status", "CANCELADA");
  for (const s of subs ?? []) {
    if (s.provider !== "ASAAS") continue;
    try {
      await cancelSubscription(userId, s.id);
    } catch (e) {
      log.error("account.delete_cancel_failed", { user: userId }, e);
      return { ok: false, message: "Não consegui cancelar sua assinatura agora, então não apaguei nada. Tente de novo em instantes." };
    }
  }

  // 2. Arquivos enviados (pasta da pessoa no bucket privado).
  const { data: files } = await admin.storage.from("uploads").list(userId, { limit: 1000 });
  if (files?.length) await admin.storage.from("uploads").remove(files.map((f) => `${userId}/${f.name}`));

  // 3. A conta (e, em cascata, todos os dados dela).
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    log.error("account.delete_failed", { user: userId, code: error.code ?? null });
    return { ok: false, message: "Não consegui excluir agora. Já registramos o problema; tente de novo em instantes." };
  }
  log.info("account.deleted", { user: userId });
  const supabase = await createClient();
  await supabase.auth.signOut().catch(() => undefined);
  redirect("/entrar?conta=excluida");
}
