/**
 * Corrige a posição da resposta certa das inéditas geradas em lotes pequenos (bug do placeBlock, corrigido em 2026-12-02:
 * em lote de 3 questões a correta só caía em A, B ou C). Sorteia de novo a posição (todas as letras) e a ordem das distratoras.
 * Não mexe em questão já respondida por alguém nem usada em simulado (o histórico guarda a letra escolhida).
 *
 *   npx tsx scripts/questions/reposicionar.mts             # simulação: mostra a distribuição antes/depois
 *   npx tsx scripts/questions/reposicionar.mts --aplicar
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { placeCorrect } from "../../src/domain/answer-position";

config({ path: ".env.local", quiet: true });
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const aplicar = process.argv.includes("--aplicar");

const rows: { id: string; options: string[]; correct_index: number }[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db
    .from("questions")
    .select("id, options, correct_index")
    .is("owner_id", null)
    .eq("origin", "ia")
    .in("status", ["aprovada", "em_revisao"])
    .order("id")
    .range(f, f + 999);
  if (error) throw error;
  rows.push(...((data ?? []) as typeof rows));
  if (!data || data.length < 1000) break;
}
const used = new Set<string>();
const { data: att } = await db.from("question_attempts").select("question_id");
for (const a of att ?? []) used.add(a.question_id as string);
const { data: mk, error: mkErr } = await db.from("mock_exam_items").select("question_id");
if (mkErr) throw mkErr;
for (const m of mk ?? []) used.add(m.question_id as string);

const before = [0, 0, 0, 0, 0];
const after = [0, 0, 0, 0, 0];
let changed = 0;
for (const q of rows) {
  before[q.correct_index]++;
  if (used.has(q.id)) {
    after[q.correct_index]++;
    continue;
  }
  const correct = q.options[q.correct_index];
  const placed = placeCorrect(
    correct,
    q.options.filter((_, i) => i !== q.correct_index),
  );
  after[placed.correctIndex]++;
  changed++;
  if (aplicar) {
    const { error } = await db.from("questions").update({ options: placed.options, correct_index: placed.correctIndex }).eq("id", q.id);
    if (error) throw error;
  }
}
const pct = (c: number[]) => c.map((x, i) => `${"ABCDE"[i]}:${Math.round((x / rows.length) * 100)}%`).join(" ");
console.log(`${rows.length} inéditas · ${used.size} já usadas (mantidas) · ${changed} reposicionadas${aplicar ? "" : " (simulação: use --aplicar)"}`);
console.log(`antes:  ${pct(before)}`);
console.log(`depois: ${pct(after)}`);
