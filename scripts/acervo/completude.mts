/**
 * Provas anteriores completas para o aluno:
 *   1. Recupera o texto de apoio perdido: questão que cita "o texto", "o autor", "o trecho"… sem texto de apoio ganha o da
 *      questão anterior mais próxima da MESMA prova (até 8 antes), que normalmente é o texto daquele bloco. Grátis.
 *   2. A IA (barata, em lote) confere se cada questão dá para resolver só com o que o aluno vê. As que dependem de grifo,
 *      figura ou texto que não veio, ou estão cortadas, ficam ESCONDIDAS (hidden_reason) — não são apagadas.
 *
 *   npm run acervo:completude              # só as ainda não conferidas
 *   npm run acervo:completude -- --refazer
 *
 * Pago (Luna) com AI_MODE=prod; grátis (Groq) em dev. Cada conteúdo repetido em várias provas é conferido uma vez.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const cp = await import("../../src/ai/prompts/completude-questao");

const refazer = process.argv.includes("--refazer");
// --escondidas: confere de novo só as escondidas (ex.: depois de corrigir o prompt).
const escondidas = process.argv.includes("--escondidas");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Q = {
  id: string;
  number: number;
  stem: string;
  support_text: string | null;
  options: string[];
  content_key: string;
  source_exam_id: string;
  completeness_v: string | null;
  hidden_reason: string | null;
};
const rows: Q[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from("source_questions")
    .select("id, number, stem, support_text, options, content_key, source_exam_id, completeness_v, hidden_reason")
    .eq("review_status", "aprovada")
    .order("id")
    .range(from, from + 999);
  if (error) throw error;
  rows.push(...((data ?? []) as Q[]));
  if (!data || data.length < 1000) break;
}

// 1. Texto de apoio da questão vizinha.
const CITA =
  /(no texto|do texto|o texto|ao texto|pelo texto|segundo o autor|no trecho|do trecho|o trecho|no poema|do poema|no par[aá]grafo|do par[aá]grafo|linhas? \d|texto acima|texto a seguir|texto abaixo|leia o texto|o cronista|a crônica|da crônica)/i;
const porProva = new Map<string, Q[]>();
for (const r of rows) {
  const l = porProva.get(r.source_exam_id) ?? [];
  l.push(r);
  porProva.set(r.source_exam_id, l);
}
let recuperados = 0;
for (const r of rows) {
  if (r.support_text || !CITA.test(r.stem)) continue;
  const viz = (porProva.get(r.source_exam_id) ?? [])
    .filter((x) => x.support_text && x.number < r.number && r.number - x.number <= 8)
    .sort((a, b) => b.number - a.number)[0];
  if (!viz) continue;
  const { error } = await db.from("source_questions").update({ support_text: viz.support_text }).eq("id", r.id).is("support_text", null);
  if (error) throw error;
  r.support_text = viz.support_text;
  r.completeness_v = null; // muda o que o aluno vê: confere de novo
  recuperados++;
}
console.log(`Texto de apoio recuperado da questão vizinha: ${recuperados}.`);

// 2. Conferência de completude, uma vez por conteúdo.
const porConteudo = new Map<string, Q>();
for (const r of rows) {
  const precisa = escondidas ? !!r.hidden_reason : refazer || !r.completeness_v;
  if (precisa && !porConteudo.has(r.content_key)) porConteudo.set(r.content_key, r);
}
const fila = [...porConteudo.values()];
console.log(`${fila.length} questões (conteúdos únicos) para conferir.`);

const tot = { completas: 0, escondidas: 0, usd: 0, lotes: 0 };
const motivos = new Map<string, number>();
const lotes: Q[][] = [];
for (let i = 0; i < fila.length; i += 8) lotes.push(fila.slice(i, i + 8));
let next = 0;
let parar = false;

async function conferir(b: Q[]) {
  for (let t = 0; t < 6 && !parar; t++) {
    try {
      const r = await runTask({
        task: "completude_questao",
        promptVersion: cp.VERSION,
        system: cp.system,
        input: cp.buildInput(
          b.map((q, k) => ({
            numero: k + 1,
            apoio: q.support_text,
            enunciado: q.support_text && q.stem.startsWith(q.support_text) ? q.stem.slice(q.support_text.length).trim() : q.stem,
            alternativas: q.options,
          })),
        ),
        schema: cp.schema,
      });
      tot.usd += r.usage.costUsd;
      for (const [k, q] of b.entries()) {
        const a = r.data.questoes.find((x) => x.numero === k + 1);
        if (!a) continue;
        const motivo = a.completa ? null : a.motivo.trim().slice(0, 200) || "incompleta";
        // Vale para todas as cópias do mesmo conteúdo (em outras provas).
        const { error } = await db
          .from("source_questions")
          .update({ hidden_reason: motivo, completeness_v: cp.VERSION })
          .eq("content_key", q.content_key);
        if (error) throw error;
        if (motivo) {
          tot.escondidas++;
          const m = motivo.toLowerCase().slice(0, 40);
          motivos.set(m, (motivos.get(m) ?? 0) + 1);
        } else tot.completas++;
      }
      return;
    } catch (e) {
      const msg = String((e as Error).message);
      console.log(`\n✗ ${msg.slice(0, 140)}`);
      if (!/quota|rate|429|limit/i.test(msg)) return;
      await sleep(65_000);
    }
  }
  parar = true;
}

const PARALELO = Math.max(1, Number(process.env.ACERVO_PARALELO ?? 4));
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    while (!parar && next < lotes.length) {
      await conferir(lotes[next++]);
      tot.lotes++;
      process.stdout.write(
        `\r${tot.lotes}/${lotes.length} lotes · ${tot.completas} completas · ${tot.escondidas} escondidas · US$ ${tot.usd.toFixed(3)}   `,
      );
    }
  }),
);
console.log(`\nPronto: ${tot.completas} completas · ${tot.escondidas} escondidas (incompletas) · US$ ${tot.usd.toFixed(3)}.`);
console.log("Motivos mais comuns:", [...motivos].sort((a, b) => b[1] - a[1]).slice(0, 8));
