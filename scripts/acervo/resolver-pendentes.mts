/**
 * A IA responde as questões de provas que ficaram sem gabarito (de qualquer origem: acervo ou upload no Admin).
 * As respostas ficam em rascunho para revisão (Admin → Provas anteriores). Também preenche a matéria que faltar.
 *
 *   npm run acervo:resolver                 # todas as provas com questões sem resposta
 *   npm run acervo:resolver -- --so "VUNESP" # só provas cujo título contém o trecho
 *
 * Grátis (Groq) com AI_MODE=dev; pago (Luna) com AI_MODE=prod — só com o ok do dono.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
const { runTask } = await import("../../src/ai/client");
const resolver = await import("../../src/ai/prompts/resolver-questoes");
const { areaOf } = await import("../../src/domain/areas");

config({ path: ".env.local", quiet: true });
const args = process.argv.slice(2);
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const L = "ABCDE";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const { data: exams } = await db.from("source_exams").select("id, title, cargo").eq("kind", "prova").order("title");
let total = 0;
for (const ex of exams ?? []) {
  if (so && !String(ex.title).toLowerCase().includes(so.toLowerCase())) continue;
  const { data: open } = await db
    .from("source_questions")
    .select("id, number, stem, options, part_name, area")
    .eq("source_exam_id", ex.id)
    .is("correct_index", null)
    .eq("annulled", false)
    .neq("review_status", "rejeitada")
    .order("number");
  if (!open?.length) continue;
  console.log(`\n▶ ${ex.title}: ${open.length} sem resposta`);
  for (let i = 0; i < open.length; i += 6) {
    const batch = open.slice(i, i + 6);
    try {
      const r = await runTask({
        task: "resolver_questoes",
        promptVersion: resolver.VERSION,
        system: resolver.system,
        input: resolver.buildInput({
          prova: String(ex.title),
          questoes: batch.map((q) => ({ numero: q.number, enunciado: q.stem, alternativas: q.options as string[] })),
        }),
        schema: resolver.schema,
      });
      for (const a of r.data.respostas) {
        const q = batch.find((x) => x.number === a.numero);
        const idx = L.indexOf(a.letra.trim().toUpperCase().charAt(0));
        if (!q || idx < 0 || idx >= (q.options as string[]).length) continue;
        await db
          .from("source_questions")
          .update({
            correct_index: idx,
            answer_source: "ia",
            answer_confidence: Math.round(a.confianca * 100) / 100,
            explanation: a.problema ? `${a.explicacao}\n\n⚠️ ${a.problema}` : a.explicacao,
            review_status: "rascunho",
            ...(q.area ? {} : { area: areaOf(q.part_name ?? "", q.stem, ex.cargo ?? "") }),
          })
          .eq("id", q.id);
        total++;
      }
      console.log(`  ${Math.min(i + 6, open.length)}/${open.length}`);
      await sleep(300);
    } catch (e) {
      console.log(`  ✗ ${String((e as Error).message).slice(0, 120)}`);
      if (/quota|rate|429|limit/i.test(String((e as Error).message))) break;
    }
  }
}
console.log(`\nPronto: ${total} respostas da IA para revisar em Admin → Provas anteriores.`);
