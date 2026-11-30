"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import { log } from "@/lib/log";

/** Origem real da requisição (produção, preview ou local), para o link do e-mail voltar ao mesmo site. */
async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return publicEnv.NEXT_PUBLIC_SITE_URL;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export type LoginState = { step: "email"; ok: boolean; message: string } | { step: "code"; email: string; ok: boolean; message: string } | null;

const emailSchema = z.email("Confira o e-mail: parece que falta alguma coisa.");

/** Passo 1: envia o e-mail com link E código de 6 dígitos (o código funciona em qualquer navegador). */
export async function sendLoginEmail(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = emailSchema.safeParse(
    String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
  );
  if (!parsed.success) return { step: "email", ok: false, message: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: `${await requestOrigin()}/auth/confirm` },
  });
  if (error) {
    log.warn("auth.send_failed", { status: error.status ?? null, code: error.code ?? null });
    return {
      step: "email",
      ok: false,
      message:
        error.status === 429
          ? "Muitos pedidos seguidos. Espere alguns minutos e tente de novo."
          : "Não consegui enviar o e-mail agora. Tente de novo daqui a pouco.",
    };
  }
  log.info("auth.sent", {});
  return { step: "code", email: parsed.data, ok: true, message: "Enviamos um e-mail para você! 💌" };
}

/** Entrar com e-mail e senha (quem criou senha em Configurações → Segurança). */
export async function signInWithPassword(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = emailSchema.safeParse(
    String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
  );
  const password = String(formData.get("password") ?? "");
  if (!email.success) return { step: "email", ok: false, message: email.error.issues[0].message };
  if (!password) return { step: "email", ok: false, message: "Digite a senha." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.data, password });
  if (error) {
    log.warn("auth.password_failed", { status: error.status ?? null, code: error.code ?? null });
    return {
      step: "email",
      ok: false,
      message:
        error.status === 429
          ? "Muitas tentativas seguidas. Espere alguns minutos."
          : "E-mail ou senha não conferem. Ainda não criou senha? Entre com o código e crie em Configurações → Segurança.",
    };
  }
  log.info("auth.password_ok", {});
  redirect("/");
}

/** Passo 2: confere o código digitado. */
export async function verifyLoginCode(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? ""));
  const token = String(formData.get("code") ?? "").replace(/\D/g, "");
  if (!email.success) return { step: "email", ok: false, message: "Digite seu e-mail de novo." };
  if (token.length < 6) return { step: "code", email: email.data, ok: false, message: "O código tem 6 números." };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: email.data, token, type: "email" });
  if (error) {
    log.warn("auth.code_failed", { status: error.status ?? null, code: error.code ?? null });
    return {
      step: "code",
      email: email.data,
      ok: false,
      message: error.code === "otp_expired" ? "Esse código venceu. Peça um novo." : "Código não confere. Confira os números no e-mail.",
    };
  }
  log.info("auth.code_ok", {});
  redirect("/");
}
