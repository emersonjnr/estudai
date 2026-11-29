/**
 * Etapa 2 da base regional: TRANSCREVER as provas baixadas (PDF → source_questions), por banca.
 * Usa leitura de PDF, que só existe no modelo pago (Claude Sonnet no Foundry): ~US$ 0,30 por prova.
 * Por isso exige AI_ALLOW_PAID=1 de propósito.
 *
 *   AI_ALLOW_PAID=1 npm run corpus:extract -- --limit 1          # transcreve 1 prova pendente
 *   npm run corpus:extract -- --dry                               # só lista o que faria
 *
 * O gabarito é outra etapa (IBAM publica gabarito por versão de caderno).
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { runTask } from "../../src/ai/client";
import * as extrair from "../../src/ai/prompts/extrair-prova";

config({ path: ".env.local" });
const args = process.argv.slice(2);
const limit = Number(args.includes("--limit") ? args[args.indexOf("--limit") + 1] : 1);
const dry = args.includes("--dry");

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const { data: pending, error } = await db
  .from("source_exams")
  .select("id, title, storage_path, exam_boards(slug)")
  .eq("extraction_status", "pendente")
  .not("storage_path", "is", null)
  .limit(limit);
if (error) throw error;
console.log(`${pending?.length ?? 0} prova(s) pendente(s) nesta rodada.`);
if (dry || !pending?.length) process.exit(0);

for (const ex of pending) {
  const board = (ex.exam_boards as unknown as { slug: string } | null)?.slug ?? "sem-banca";
  const file = await db.storage.from("corpus").download(ex.storage_path!);
  if (file.error) {
    console.error(`✗ ${ex.title}: não baixei do storage (${file.error.message})`);
    continue;
  }
  const buf = Buffer.from(await file.data.arrayBuffer());
  try {
    const r = await runTask({
      task: "extrair_prova_pdf",
      promptVersion: extrair.VERSION,
      system: extrair.system,
      input: extrair.input,
      schema: extrair.schema,
      pdf: { base64: buf.toString("base64") },
    });
    const rows = r.data.questoes.map((q) => ({
      source_exam_id: ex.id,
      number: q.numero,
      part_name: q.disciplina,
      stem: q.texto_base ? `${q.texto_base}\n\n${q.enunciado}` : q.enunciado,
      options: q.alternativas,
      question_style: q.estilo,
      extraction_confidence: q.legivel ? 0.9 : 0.4,
      review_status: "rascunho",
    }));
    const ins = await db.from("source_questions").upsert(rows, { onConflict: "source_exam_id,number" });
    if (ins.error) throw ins.error;
    await db.from("source_exams").update({ extraction_status: "extraida" }).eq("id", ex.id);
    console.log(`✓ [${board}] ${ex.title}: ${rows.length} questões · US$ ${r.usage.costUsd.toFixed(3)}`);
  } catch (e) {
    await db.from("source_exams").update({ extraction_status: "erro" }).eq("id", ex.id);
    console.error(`✗ [${board}] ${ex.title}: ${(e as Error).message}`);
  }
}
