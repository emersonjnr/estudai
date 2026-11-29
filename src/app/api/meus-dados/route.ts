/** LGPD: o aluno baixa tudo o que é dele (RLS garante que só vem o dele). Liberado mesmo no modo leitura. */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { log } from "@/lib/log";

export async function GET() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return NextResponse.json({ error: "faça login" }, { status: 401 });

  const tables = ["profiles", "user_exams", "user_parts", "user_topics", "notes", "cards", "card_reviews", "study_sessions", "subscriptions", "payments"] as const;
  const out: Record<string, unknown> = { exportado_em: new Date().toISOString() };
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select("*");
    if (error) log.warn("export.table_failed", { user: userId, table: t, code: error.code });
    // Não exporta a imagem do QR nem o copia e cola (ruído); o resto é do aluno.
    out[t] = t === "payments" ? (data ?? []).map((row) => ({ ...row, pix_image: undefined, pix_payload: undefined })) : (data ?? []);
  }
  log.info("export.done", { user: userId });
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="meus-dados-caderno-de-estudos.json"`,
    },
  });
}
