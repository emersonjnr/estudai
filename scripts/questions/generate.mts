/**
 * Gera questões inéditas de um tópico, no estilo de uma banca, e guarda no banco (status em_revisao/rejeitada).
 *
 *   npm run questions:generate -- --banca ibam --topico ferreiro-e-teberosky-psicogenese-da-lingua-escrita \
 *        --ref referencias/ferreiro.txt [--estilos proposicoes,incorreta,situacao_sala,direta]
 *   npm run questions:stats      # tamanho do banco por banca
 *
 * Em AI_MODE=dev (padrão) usa o Groq (grátis). A referência é a ÚNICA fonte da questão.
 */
import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { generateAndStore } from "../../src/ai/question-bank";
import { ESTILOS, type Estilo } from "../../src/ai/prompts/gerar-questoes";

config({ path: ".env.local" });
const args = process.argv.slice(2);
const arg = (k: string) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : undefined);

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

if (args.includes("--stats")) {
  const { data, error } = await db.from("question_bank_by_board").select("*").order("banca");
  if (error) throw error;
  console.table(data);
  process.exit(0);
}

const banca = arg("banca");
const topico = arg("topico");
const refPath = arg("ref");
if (!banca || !topico || !refPath) {
  console.error("Uso: --banca <slug> --topico <slug> --ref <arquivo.txt> [--estilos a,b,c]");
  process.exit(1);
}
const estilos = (arg("estilos") ?? "proposicoes,incorreta,situacao_sala,direta").split(",") as Estilo[];
if (estilos.some((e) => !ESTILOS.includes(e))) throw new Error(`Estilos válidos: ${ESTILOS.join(", ")}`);

const reference = await readFile(refPath, "utf8");
const r = await generateAndStore(db, { boardSlug: banca, topicSlug: topico, reference, styles: estilos });
console.log(`\n${r.saved} para revisão · ${r.rejected} rejeitadas pelas regras · ${r.duplicates} duplicadas · modelo ${r.model} · US$ ${r.costUsd.toFixed(4)}`);
if (r.warnings.length) console.log(`avisos da IA: ${r.warnings.join(" | ")}`);
