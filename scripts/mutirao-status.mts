import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { data } = await db.from("questions").select("status, model, created_at, topics(title), checks").eq("prompt_version", "gerar_questoes@2").order("created_at");
const by = new Map<string, { ok: number; rej: number }>();
for (const q of data ?? []) {
  const t = (q.topics as unknown as { title: string })?.title ?? "?";
  const c = by.get(t) ?? { ok: 0, rej: 0 };
  if (q.status === "rejeitada") c.rej++;
  else c.ok++;
  by.set(t, c);
}
console.log(`${data?.length ?? 0} questões geradas (prompt v2) · modelos: ${[...new Set((data ?? []).map((q) => q.model))].join(", ")}`);
console.log(`primeira: ${data?.[0]?.created_at ?? "-"} · última: ${data?.at(-1)?.created_at ?? "-"}`);
for (const [t, c] of by) console.log(` ${c.ok} ok · ${c.rej} rejeitadas | ${t.slice(0, 70)}`);
const reasons = new Map<string, number>();
for (const q of data ?? []) for (const ch of (q.checks as { code: string; blocking: boolean }[]) ?? []) if (ch.blocking) reasons.set(ch.code, (reasons.get(ch.code) ?? 0) + 1);
console.log("motivos de rejeição:", [...reasons].map(([k, v]) => `${k}=${v}`).join(" · ") || "nenhum");
