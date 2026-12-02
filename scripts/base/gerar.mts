/**
 * Cursos base: cria as lições no catálogo (topics, slug base-<curso>-NN), gera a aula guiada de cada uma e escreve o plano
 * de questões referencias/mutirao-base.json (3 lotes por lição, pela aula). Depois: npm run cards:gerar e o mutirão.
 *
 *   AI_MODE=prod npx tsx scripts/base/gerar.mts            # tudo o que falta
 *   AI_MODE=prod npx tsx scripts/base/gerar.mts --so logica
 */
import { config } from "dotenv";
import { writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { buildLesson } = await import("../../src/corpus/lesson");
const { BASE_COURSES, lessonSlug } = await import("../../src/domain/base-courses");

const args = process.argv.slice(2);
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const lotes: { ref: string; topico: string; estilos: string[] }[] = [];
const ROT = [
  ["direta", "incorreta", "direta"],
  ["proposicoes", "direta", "incorreta"],
  ["direta", "direta", "incorreta"],
];
let feitas = 0;
for (const c of BASE_COURSES.filter((x) => !so || x.slug === so)) {
  console.log(`\n▶ ${c.title} (${c.lessons.length} lições)`);
  for (const { n, title, sub } of c.lessons) {
    const slug = lessonSlug(c.slug, n);
    const { data: t, error } = await db
      .from("topics")
      .upsert({ slug, title, kind: "conteudo", past_area: c.area, past_subtopics: [sub] }, { onConflict: "slug" })
      .select("id")
      .single();
    if (error) throw error;
    for (const e of ROT) lotes.push({ ref: "aula", topico: slug, estilos: e });
    const { data: has } = await db.from("topic_lessons").select("topic_id").eq("topic_id", t.id).maybeSingle();
    if (has) continue;
    try {
      const r = await buildLesson(db, {
        topicId: t.id,
        title,
        part: c.title,
        exam: `Curso base de ${c.title} (preparação para concursos)`,
        boardSlug: null,
        boardName: null,
      });
      feitas++;
      console.log(`  ✓ ${title} (${r.lesson.partes.length} partes)`);
    } catch (e) {
      console.log(`  ✗ ${title}: ${String((e as Error).message).slice(0, 140)}`);
    }
  }
}
await writeFile(
  "referencias/mutirao-base.json",
  JSON.stringify(
    { $comment: "Cursos base (src/domain/base-courses.ts): 3 lotes por lição, pela aula guiada.", banca: "cesgranrio", lotes },
    null,
    2,
  ) + "\n",
);
console.log(`\nPronto: ${feitas} aulas novas · plano de questões com ${lotes.length} lotes em referencias/mutirao-base.json.`);
