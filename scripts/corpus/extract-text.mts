/**
 * Organiza em questões as provas com texto pronto (o mesmo que o botão do admin), pedaço por pedaço.
 * Grátis em AI_MODE=dev (Groq). Pausa entre pedaços por causa do limite por minuto.
 *   npm run corpus:organize
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
const { processNextChunk } = await import("../../src/corpus/ingest");
const PAUSA = Number(process.env.CORPUS_PAUSA_MS ?? 30000);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { data } = await db.from("source_exams").select("id, title").eq("extraction_status", "pendente").not("text_path", "is", null);
for (const ex of data ?? []) {
  let saved = 0;
  for (let guard = 0; guard < 60; guard++) {
    try {
      const r = await processNextChunk(db, ex.id);
      saved += r.saved;
      console.log(`  ${ex.title}: pedaço ${r.chunksDone}/${r.chunksTotal} (+${r.saved})`);
      if (r.done) break;
    } catch (e) {
      console.log(`  ${ex.title}: erro no pedaço, tentando de novo em 1 min — ${(e as Error).message.slice(0, 120)}`);
      await new Promise((res) => setTimeout(res, 60000));
      continue;
    }
    await new Promise((res) => setTimeout(res, PAUSA));
  }
  console.log(`${ex.title}: ${saved} questões organizadas`);
}
