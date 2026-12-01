/**
 * Temas de redação/discursiva no estilo da banca, para cada concurso do catálogo com redação (exams.essay).
 *
 *   npx tsx scripts/redacao/temas.mts                # 8 temas por concurso que ainda não tem
 *   npx tsx scripts/redacao/temas.mts --so bb-       # só os concursos cujo slug contém o trecho
 *
 * Pago (Luna, centavos) com AI_MODE=prod.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const prompt = await import("../../src/ai/prompts/tema-redacao");
const { essayRules } = await import("../../src/domain/essay");

const args = process.argv.slice(2);
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
const N = 8;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const { data: exams } = await db.from("exams").select("id, slug, title, essay, exam_boards(name)").not("essay", "is", null);
const { data: has } = await db.from("essay_themes").select("exam_id");
const done = new Set((has ?? []).map((h) => h.exam_id as string));
let usd = 0;
let total = 0;
for (const ex of (exams ?? []).filter((e) => !done.has(e.id as string) && (!so || String(e.slug).includes(so)))) {
  const rules = essayRules(ex.essay as Record<string, unknown>);
  if (!rules) continue;
  try {
    const r = await runTask({
      task: "tema_redacao",
      promptVersion: prompt.VERSION,
      system: prompt.system,
      input: prompt.buildInput({
        concurso: ex.title as string,
        banca: (ex.exam_boards as unknown as { name: string } | null)?.name ?? null,
        tipo: rules.label,
        linhas: rules.lines,
        criterios: rules.criteria.map((c) => c.name),
        n: N,
      }),
      schema: prompt.schema,
    });
    usd += r.usage.costUsd;
    const rows = r.data.temas
      .filter((t) => t.titulo.trim() && t.enunciado.trim().length > 40)
      .slice(0, N)
      .map((t, i) => ({ exam_id: ex.id, sort: i, title: t.titulo.trim(), statement: t.enunciado.trim(), tip: t.dica.trim() || null, prompt_version: prompt.VERSION }));
    const { error } = await db.from("essay_themes").insert(rows);
    if (error) throw error;
    total += rows.length;
    console.log(`✓ ${ex.slug}: ${rows.length} temas`);
  } catch (e) {
    console.log(`✗ ${ex.slug}: ${String((e as Error).message).slice(0, 140)}`);
  }
}
console.log(`Pronto: ${total} temas · US$ ${usd.toFixed(3)}.`);
