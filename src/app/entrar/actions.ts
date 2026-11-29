"use server";

import { headers } from "next/headers";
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

export type LoginState = { ok: boolean; message: string } | null;

const schema = z.object({ email: z.email("Confira o e-mail: parece que falta alguma coisa.") });

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${await requestOrigin()}/auth/confirm` },
  });
  if (error) {
    log.warn("auth.magic_link_failed", { status: error.status ?? null, code: error.code ?? null });
    return {
      ok: false,
      message: error.status === 429
        ? "Muitos pedidos seguidos. Espere um minutinho e tente de novo."
        : "Não consegui enviar o link agora. Tente de novo daqui a pouco.",
    };
  }
  return { ok: true, message: "Pronto! Abra seu e-mail e toque no link para entrar. 💌" };
}
