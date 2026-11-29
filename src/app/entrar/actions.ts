"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";

export type LoginState = { ok: boolean; message: string } | null;

const schema = z.object({ email: z.email("Confira o e-mail: parece que falta alguma coisa.") });

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/auth/confirm` },
  });
  if (error) {
    return {
      ok: false,
      message: error.status === 429
        ? "Muitos pedidos seguidos. Espere um minutinho e tente de novo."
        : "Não consegui enviar o link agora. Tente de novo daqui a pouco.",
    };
  }
  return { ok: true, message: "Pronto! Abra seu e-mail e toque no link para entrar. 💌" };
}
