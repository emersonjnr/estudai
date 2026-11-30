/**
 * Mutirão: gera um lote de questões inéditas para cada referência de referencias/mutirao.json
 * e guarda no banco (em_revisao / rejeitada). Revisão humana em Admin → Revisar questões.
 *
 *   npm run questions:mutirao                 # todos os lotes
 *   npm run questions:mutirao -- --so lerner  # só os lotes cujo arquivo contém "lerner"
 *   npm run questions:mutirao -- --plano referencias/mutirao-bb.json   # outro plano (ex.: Banco do Brasil)
 *
 * Em AI_MODE=dev (padrão) usa o Groq: custo zero. Pausa entre lotes por causa do limite do plano grátis.
 */
import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { generateAndStore } from "../../src/ai/question-bank";
import type { Estilo } from "../../src/ai/prompts/gerar-questoes";

config({ path: ".env.local" });
const args = process.argv.slice(2);
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
// --rodada N: gira a lista de estilos de cada lote (varia as questões entre rodadas).
const rodada = args.includes("--rodada") ? Number(args[args.indexOf("--rodada") + 1]) : 0;
const girar = <T,>(xs: T[], n: number) => xs.map((_, i) => xs[(i + n) % xs.length]);
const PAUSA_MS = Number(process.env.MUTIRAO_PAUSA_MS ?? 15000);

const planoPath = args.includes("--plano") ? args[args.indexOf("--plano") + 1] : "referencias/mutirao.json";
const plano = JSON.parse(await readFile(planoPath, "utf8")) as {
  banca: string;
  lotes: { ref: string; topico: string; estilos: Estilo[] }[];
};
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const lotes = plano.lotes.filter((l) => !so || l.ref.includes(so));

const total = { saved: 0, rejected: 0, duplicates: 0, failed: 0, usd: 0 };
for (const [i, lote] of lotes.entries()) {
  const nome = lote.ref.split("/").pop();
  try {
    const reference = await readFile(lote.ref, "utf8");
    const r = await generateAndStore(db, { boardSlug: plano.banca, topicSlug: lote.topico, reference, styles: girar(lote.estilos, rodada) });
    total.saved += r.saved;
    total.rejected += r.rejected;
    total.duplicates += r.duplicates;
    total.usd += r.costUsd;
    console.log(`${i + 1}/${lotes.length} ${nome}: ${r.saved} para revisão · ${r.rejected} rejeitadas · ${r.duplicates} repetidas`);
  } catch (e) {
    total.failed++;
    console.log(`${i + 1}/${lotes.length} ${nome}: ✗ ${(e as Error).message.slice(0, 160)}`);
  }
  if (i < lotes.length - 1) await new Promise((res) => setTimeout(res, PAUSA_MS));
}
console.log(
  `\nMutirão: ${total.saved} questões para revisão · ${total.rejected} rejeitadas pelas regras · ${total.duplicates} repetidas · ${total.failed} lotes com erro · custo US$ ${total.usd.toFixed(4)}`,
);
console.log("Revise em: Admin → Revisar questões.");
