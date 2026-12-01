/**
 * Teste de ponta a ponta dos cards automáticos, no Supabase real: aluno temporário, concurso do catálogo (BB TI),
 * um assunto estudado → recebe os cards do catálogo uma vez só. APAGA o aluno no final.
 *
 *   npx tsx --conditions=react-server scripts/smoke-auto-cards.mts
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local", quiet: true });
const { syncAutoCards } = await import("../src/lib/data/auto-cards");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};
const email = `smoke-cards-${Date.now()}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created, error: cErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (cErr) throw cErr;
const uid = created.user.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });
try {
  const { data: tc } = await admin.from("topic_cards").select("topic_id").limit(1).single();
  const { data: et } = await admin.from("exam_topics").select("exam_id").eq("topic_id", tc!.topic_id).limit(1).single();
  const r = await user.rpc("create_user_exam_from_catalog", { p_exam_id: et!.exam_id, p_exam_date: null });
  check("concurso criado", !r.error, r.error?.message);
  const { data: ut } = await user.from("user_topics").select("id, topic_id").eq("topic_id", tc!.topic_id).single();
  const { count: nCat } = await admin.from("topic_cards").select("id", { count: "exact", head: true }).eq("topic_id", tc!.topic_id);
  const n1 = await syncAutoCards(user, admin, uid, [ut!.id]);
  check("cards do catálogo entram no baralho", n1 === nCat && n1 >= 5, `${n1} de ${nCat}`);
  const n2 = await syncAutoCards(user, admin, uid, [ut!.id]);
  check("segunda vez não duplica", n2 === 0);
  const { data: mine } = await user.from("cards").select("auto, type").eq("user_topic_id", ut!.id);
  check("cards marcados como automáticos e do tipo flash", (mine ?? []).length === n1 && (mine ?? []).every((c) => c.auto && c.type === "flash"));
  const leak = await user.from("topic_cards").select("id").limit(1);
  check("aluno não lê o catálogo direto", (leak.data ?? []).length === 0);
} finally {
  await admin.auth.admin.deleteUser(uid);
  console.log(failures ? `\n${failures} falha(s).` : "\nTudo certo (aluno de teste apagado).");
  process.exit(failures ? 1 : 0);
}
