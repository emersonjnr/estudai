/**
 * Gera (antes) a aula guiada de cada assunto de um concurso do catálogo e guarda em topic_lessons.
 * Usa o material de referência do assunto + questões reais parecidas do acervo (RAG).
 *
 *   npm run aulas:gerar -- --exame "Agente de Tecnologia"                       # todos os assuntos que ainda não têm aula
 *   npm run aulas:gerar -- --exame "Agente de Tecnologia" --parte "Tecnologia"  # só uma parte
 *   npm run aulas:gerar -- --exame "..." --limite 3 --refazer                   # refaz as que já existem
 *
 * Grátis (Groq) com AI_MODE=dev; pago (Luna) com AI_MODE=prod — só com o ok do dono.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { buildLesson } = await import("../../src/corpus/lesson");

const args = process.argv.slice(2);
const opt = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const exame = opt("--exame");
const parte = opt("--parte")?.toLowerCase();
const limite = Number(opt("--limite") ?? 999);
const refazer = args.includes("--refazer");
if (!exame) throw new Error('Use --exame "trecho do título do concurso"');

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { data: exams } = await db.from("exams").select("id, title, template_exam_id, exam_boards(slug, name)").ilike("title", `%${exame}%`);
if (!exams?.length) throw new Error(`Nenhum concurso com "${exame}" no título.`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let feitas = 0;
for (const ex of exams) {
  const board = ex.exam_boards as unknown as { slug: string; name: string } | null;
  const src = ex.template_exam_id ?? ex.id;
  const [{ data: parts }, { data: topics }] = await Promise.all([
    db.from("exam_parts").select("id, name, sort").eq("exam_id", src).order("sort"),
    db.from("exam_topics").select("topic_id, part_id, topics(title)").eq("exam_id", src),
  ]);
  const { data: done } = await db.from("topic_lessons").select("topic_id");
  const has = new Set((done ?? []).map((d) => d.topic_id as string));
  console.log(`\n▶ ${ex.title} (${topics?.length ?? 0} assuntos)`);
  for (const p of parts ?? []) {
    if (parte && !String(p.name).toLowerCase().includes(parte)) continue;
    for (const t of (topics ?? []).filter((x) => x.part_id === p.id)) {
      if (feitas >= limite) break;
      const title = (t.topics as unknown as { title: string }).title;
      if (has.has(t.topic_id as string) && !refazer) continue;
      try {
        const r = await buildLesson(db, {
          topicId: t.topic_id as string,
          title,
          part: p.name as string,
          exam: ex.title as string,
          boardSlug: board?.slug ?? null,
          boardName: board?.name ?? null,
        });
        has.add(t.topic_id as string);
        feitas++;
        console.log(
          `  ✓ ${p.name} · ${title} (${r.lesson.partes.length} partes, ${r.grounded ? "com material" : "SEM material"}, ${r.real} questões reais)`,
        );
      } catch (e) {
        console.log(`  ✗ ${title}: ${String((e as Error).message).slice(0, 140)}`);
      }
      await sleep(300);
    }
  }
}
console.log(`\nPronto: ${feitas} aulas.`);
