/**
 * Liga cada assunto do catálogo (editais) à matéria e aos assuntos das provas anteriores, para a página do assunto
 * oferecer "questões de provas reais deste assunto". A IA (barata, em lote de 25) escolhe da lista fixa de past-topics.
 *
 *   npm run acervo:mapear              # só os assuntos ainda não ligados
 *   npm run acervo:mapear -- --refazer
 *   npm run acervo:mapear -- --refazer --area informatica   # só os assuntos ligados a uma matéria
 *
 * Grátis (Groq) com AI_MODE=dev; pago (Luna, centavos no total) com AI_MODE=prod.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const mp = await import("../../src/ai/prompts/mapear-assunto");
const { canonSubtopic, PAST_TOPICS } = await import("../../src/domain/past-topics");

const refazer = process.argv.includes("--refazer");
const soArea = process.argv.includes("--area") ? process.argv[process.argv.indexOf("--area") + 1] : null;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

// Assuntos que estão em algum edital, com o nome da parte (ajuda a decidir a matéria).
const rows: { topic_id: string; topics: { title: string; past_area: string | null }; exam_parts: { name: string } }[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from("exam_topics")
    .select("topic_id, topics!inner(title, past_area), exam_parts!inner(name)")
    .order("topic_id")
    .range(from, from + 999);
  if (error) throw error;
  rows.push(...((data ?? []) as unknown as typeof rows));
  if (!data || data.length < 1000) break;
}
const uniq = new Map<string, { titulo: string; parte: string }>();
for (const r of rows)
  if ((refazer && (!soArea || r.topics.past_area === soArea)) || !r.topics.past_area)
    uniq.set(r.topic_id, { titulo: r.topics.title, parte: r.exam_parts.name });
const todos = [...uniq].map(([id, t]) => ({ id, ...t }));
console.log(`${todos.length} assuntos para ligar.`);

let ligados = 0;
let semProva = 0;
let usd = 0;
for (let i = 0; i < todos.length; i += 25) {
  const lote = todos.slice(i, i + 25);
  try {
    const r = await runTask({
      task: "mapear_assunto",
      promptVersion: mp.VERSION,
      system: mp.system,
      input: mp.buildInput(lote.map((t, k) => ({ id: k + 1, titulo: t.titulo, parte: t.parte }))),
      schema: mp.schema,
    });
    usd += r.usage.costUsd;
    for (const a of r.data.assuntos) {
      const t = lote[a.id - 1];
      if (!t) continue;
      // Só vale assunto de matéria com lista fixa (nas outras o nome do assunto varia demais para ligar).
      const subs = PAST_TOPICS[a.area] ? [...new Set(a.provas.map((p) => canonSubtopic(a.area, p)).filter((x): x is string => !!x))] : [];
      if (!subs.length) semProva++;
      const { error } = await db
        .from("topics")
        .update({ past_area: a.area, past_subtopics: subs.length ? subs : null })
        .eq("id", t.id);
      if (error) throw error;
      ligados++;
    }
    process.stdout.write(
      `\r${Math.min(i + 25, todos.length)}/${todos.length} · ${ligados} ligados (${semProva} sem assunto de prova) · US$ ${usd.toFixed(4)}   `,
    );
  } catch (e) {
    console.log(`\n✗ ${String((e as Error).message).slice(0, 160)}`);
  }
}
console.log(`\nPronto: ${ligados} assuntos ligados (${semProva} sem questões de prova correspondentes) · US$ ${usd.toFixed(4)}.`);
