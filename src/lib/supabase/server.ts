import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClientRaw } from "@supabase/supabase-js";
import { publicEnv, serverEnv } from "@/lib/env";

/** Cliente do usuário logado: respeita RLS. Use em Server Components, Actions e Route Handlers. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy já renova a sessão.
        }
      },
    },
  });
}

/** Usuário atual validado (JWT verificado) ou redireciona para /entrar. */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/entrar");
  return { supabase, userId: claims.sub, email: (claims.email as string | undefined) ?? null };
}

/**
 * Cliente com chave secreta: IGNORA RLS. Só para jobs/admin (base regional, catálogo).
 * Nunca use para dados do aluno em resposta a uma requisição do aluno.
 */
export function createAdminClient() {
  return createAdminClientRaw(publicEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv().SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
