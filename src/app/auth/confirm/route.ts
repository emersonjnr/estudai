import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { log } from "@/lib/log";

/** Destino do link mágico enviado por e-mail (fluxo PKCE do Supabase). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
    log.warn("auth.confirm_failed", { status: error.status ?? null, code: error.code ?? null });
  } else {
    log.warn("auth.confirm_missing_code", {});
  }
  return NextResponse.redirect(`${origin}/entrar?erro=link`);
}
