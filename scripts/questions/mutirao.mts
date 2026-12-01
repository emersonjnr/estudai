/**
 * Mutirão: gera um lote de questões inéditas para cada referência de referencias/mutirao.json
 * e guarda no banco (em_revisao / rejeitada). Revisão humana em Admin → Revisar questões.
 *
 *   npm run questions:mutirao                 # todos os lotes
 *   npm run questions:mutirao -- --so lerner  # só os lotes cujo arquivo contém "lerner"
 *   npm run questions:mutirao -- --plano referencias/mutirao-bb.json   # outro plano (ex.: Banco do Brasil)
 *   npm run questions:mutirao -- --plano referencias/mutirao-pg.json --pular-feitos   # não repete lote que já gerou
 *
 * Lote com "ref": "aula" usa a AULA GUIADA do assunto (topic_lessons) como referência: só para assuntos sem texto
 * oficial; essas questões pedem revisão mais cuidadosa.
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
let lotes = plano.lotes.filter((l) => !so || l.ref.includes(so) || l.topico.includes(so));

// --pular-feitos: lote cuja referência já gerou questões para o assunto não roda de novo (retomar depois de parar).
if (args.includes("--pular-feitos")) {
  const feitos: { source_ref: unknown; topics: unknown }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await db
      .from("questions")
      .select("source_ref, topics!inner(slug)")
      .is("owner_id", null)
      .order("id")
      .range(from, from + 999);
    feitos.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const chave = new Set(
    feitos.map((q) => `${(q.topics as unknown as { slug: string }).slug}|${(q.source_ref as { ref?: string } | null)?.ref ?? ""}`),
  );
  const antes = lotes.length;
  lotes = lotes.filter((l) => !chave.has(`${l.topico}|${l.ref}`));
  console.log(`Pulando ${antes - lotes.length} lotes já feitos.`);
}

/** Aula guiada do assunto em texto corrido (referência dos lotes "aula"). */
async function aulaComoTexto(slug: string): Promise<string> {
  const { data } = await db.from("topic_lessons").select("content, grounded, topics!inner(slug, title)").eq("topics.slug", slug).maybeSingle();
  if (!data) throw new Error("assunto ainda sem aula guiada");
  const a = data.content as import("../../src/ai/prompts/aula-guiada").Output;
  const t = (data.topics as unknown as { title: string }).title;
  return [
    `[AULA GUIADA — conteúdo didático gerado por IA${data.grounded ? " a partir de material de referência" : ""}; revisar com cuidado]`,
    t,
    "---",
    `Objetivo: ${a.objetivo}`,
    ...a.partes.map((x) => `## ${x.titulo}\n${x.texto}\nExemplo: ${x.exemplo}`),
    a.comoCai.length ? `Como cai: ${a.comoCai.map((c) => `${c.resumo} (${c.dica})`).join(" ")}` : "",
    `Pegadinhas: ${a.pegadinhas.join(" ")}`,
    `Resumo: ${a.resumoFinal.join(" ")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

const total = { saved: 0, rejected: 0, duplicates: 0, failed: 0, usd: 0 };
for (const [i, lote] of lotes.entries()) {
  const nome = lote.ref.split("/").pop();
  try {
    const reference = lote.ref === "aula" ? await aulaComoTexto(lote.topico) : await readFile(lote.ref, "utf8");
    const r = await generateAndStore(db, {
      boardSlug: plano.banca,
      topicSlug: lote.topico,
      reference,
      refPath: lote.ref,
      styles: girar(lote.estilos, rodada),
    });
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
