/** Prepara o texto (sem IA) das provas que já estão no armazenamento. `npx tsx scripts/corpus/prepare-existing.mts` */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
const { prepareExisting } = await import("../../src/corpus/ingest");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { data } = await db.from("source_exams").select("id, title").eq("extraction_status", "pendente").is("text_path", null);
for (const ex of data ?? []) {
  try {
    console.log(ex.title, "→", JSON.stringify(await prepareExisting(db, ex.id)));
  } catch (e) {
    console.log(ex.title, "→ erro:", (e as Error).message);
  }
}
