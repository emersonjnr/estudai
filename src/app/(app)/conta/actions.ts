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
  if (
    String(form.get("confirm") ?? "")
      .trim()
      .toUpperCase() !== "EXCLUIR"
  ) {
    return { ok: false, message: "Para confirmar, digite EXCLUIR no campo." };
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

export type SettingsResult = { ok: boolean; message: string } | null;

/** Perfil: nome (como o app chama você) e cidade. */
export async function saveProfileAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 60);
  const city = String(form.get("city") ?? "")
    .trim()
    .slice(0, 80);
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name || null, city: city || null })
    .eq("user_id", userId);
  if (error) {
    log.error("account.profile_failed", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui salvar agora. Tente de novo." };
  }
  return { ok: true, message: "Perfil salvo." };
}

/** Trocar o e-mail: o Supabase manda um link de confirmação para o endereço novo. */
export async function changeEmailAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { ok: false, message: "Confira o e-mail." };
  const { supabase, userId, email: current } = await requireUser();
  if (email === current?.toLowerCase()) return { ok: false, message: "Esse já é o seu e-mail." };
  const { error } = await supabase.auth.updateUser({ email });
  if (error) {
    log.warn("account.email_change_failed", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui pedir a troca agora. Tente de novo em alguns minutos." };
  }
  return {
    ok: true,
    message:
      "Mandamos um link de confirmação para o e-mail novo (e, por segurança, pode chegar outro no atual). A troca só vale depois de confirmar.",
  };
}

/** Criar ou trocar a senha (para entrar com e-mail e senha, sem esperar o código). */
export async function setPasswordAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < 8 || password.length > 72) return { ok: false, message: "A senha precisa ter de 8 a 72 caracteres." };
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return { ok: false, message: "Use letras e números na senha." };
  if (password !== confirm) return { ok: false, message: "As duas senhas não são iguais." };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    log.warn("account.password_failed", { user: userId, code: error.code });
    return {
      ok: false,
      message:
        error.code === "weak_password"
          ? "Senha fraca: use uma mais longa, misturando letras e números."
          : error.code === "same_password"
            ? "Essa já é a sua senha."
            : "Não consegui salvar a senha agora. Tente de novo.",
    };
  }
  return { ok: true, message: "Senha salva! Da próxima vez, entre com e-mail e senha (o navegador pode guardar para você)." };
}

/** Sair de todos os aparelhos (encerra todas as sessões). */
export async function signOutEverywhereAction() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/entrar");
}
