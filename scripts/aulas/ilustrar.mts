/**
 * Figuras das aulas guiadas: a IA (barata) escolhe onde uma figura ajuda e a descreve num formato fixo; o código desenha
 * (src/components/lesson-figure.tsx). Grava em topic_lessons.content.figuras.
 *
 *   AI_MODE=prod npx tsx scripts/aulas/ilustrar.mts                    # todas as aulas ainda sem figuras desta versão
 *   AI_MODE=prod npx tsx scripts/aulas/ilustrar.mts --so bb22-ti --limite 5
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const prompt = await import("../../src/ai/prompts/ilustrar-aula");
const { sanitizeFigures } = await import("../../src/domain/figure");

const args = process.argv.slice(2);
const opt = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const so = opt("--so");
const limite = Number(opt("--limite") ?? Infinity);
const PARALELO = Number(process.env.FIG_PARALELO ?? 4);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

type Row = {
  topic_id: string;
  content: Record<string, unknown> & { partes: { titulo: string; texto: string; exemplo: string }[] };
  topics: { slug: string; title: string };
};
const rows: Row[] = [];
for (let f = 0; ; f += 500) {
  let q = db
    .from("topic_lessons")
    .select("topic_id, content, topics!inner(slug, title)")
    .order("topic_id")
    .range(f, f + 499);
  if (so) q = q.like("topics.slug", `${so}%`);
  const { data, error } = await q;
  if (error) throw error;
  rows.push(...((data ?? []) as unknown as Row[]));
  if (!data || data.length < 500) break;
}
const open = rows.filter((r) => r.content.figuras_v !== prompt.VERSION).slice(0, limite);
console.log(`${open.length} aulas para ilustrar.`);

const tot = { aulas: 0, figuras: 0, sem: 0, falhas: 0, usd: 0, tipos: {} as Record<string, number> };
let next = 0;
async function worker() {
  while (next < open.length) {
    const r = open[next++];
    try {
      const res = await runTask({
        task: "ilustrar_aula",
        promptVersion: prompt.VERSION,
        system: prompt.system,
        input: prompt.buildInput({ assunto: r.topics.title, partes: r.content.partes }),
        schema: prompt.schema,
      });
      tot.usd += res.usage.costUsd;
      const figuras = sanitizeFigures(res.data.figuras, r.content.partes.length);
      const { error } = await db
        .from("topic_lessons")
        .update({ content: { ...r.content, figuras, figuras_v: prompt.VERSION } })
        .eq("topic_id", r.topic_id);
      if (error) throw error;
      tot.aulas++;
      tot.figuras += figuras.length;
      if (!figuras.length) tot.sem++;
      for (const f of figuras) tot.tipos[f.tipo] = (tot.tipos[f.tipo] ?? 0) + 1;
    } catch (e) {
      tot.falhas++;
      console.log(`  ✗ ${r.topics.slug}: ${String((e as Error).message).slice(0, 120)}`);
    }
    if ((tot.aulas + tot.falhas) % 25 === 0)
      console.log(`  ${tot.aulas + tot.falhas}/${open.length} · ${tot.figuras} figuras · US$ ${tot.usd.toFixed(3)}`);
  }
}
await Promise.all(Array.from({ length: PARALELO }, worker));
console.log(
  `Pronto: ${tot.aulas} aulas · ${tot.figuras} figuras (${tot.sem} aulas sem figura) · ${tot.falhas} falhas · US$ ${tot.usd.toFixed(3)} · ${JSON.stringify(tot.tipos)}`,
);
