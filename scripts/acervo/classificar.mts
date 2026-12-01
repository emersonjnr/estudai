/**
 * Organiza as provas anteriores por matéria e assunto: a IA (barata, em lote de 15) lê cada questão ainda não
 * classificada e escolhe a matéria e um assunto da lista fixa (src/domain/past-topics.ts).
 *
 *   npm run acervo:classificar                 # só as que faltam
 *   npm run acervo:classificar -- --limite 60  # teste pequeno
 *   npm run acervo:classificar -- --refazer    # reclassifica tudo (nova versão da lista)
 *   npm run acervo:classificar -- --refazer --area informatica   # só uma matéria (lista dela mudou)
 *
 * Grátis (Groq) com AI_MODE=dev; pago (Luna, ~US$ 0,0007 por lote) com AI_MODE=prod.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const cls = await import("../../src/ai/prompts/classificar-prova");
const { canonSubtopic } = await import("../../src/domain/past-topics");
const { AREAS } = await import("../../src/domain/areas");

const args = process.argv.slice(2);
const limite = args.includes("--limite") ? Number(args[args.indexOf("--limite") + 1]) : Infinity;
const refazer = args.includes("--refazer");
const soArea = args.includes("--area") ? args[args.indexOf("--area") + 1] : null;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Q = {
  id: string;
  number: number;
  stem: string;
  support_text: string | null;
  options: string[];
  part_name: string | null;
  area: string | null;
  source_exam_id: string;
  source_exams: { title: string; cargo: string | null };
};
const all: Q[] = [];
for (let from = 0; ; from += 1000) {
  let q = db
    .from("source_questions")
    .select("id, number, stem, support_text, options, part_name, area, source_exam_id, source_exams(title, cargo)")
    .neq("review_status", "rejeitada")
    .order("source_exam_id")
    .order("number")
    .range(from, from + 999);
  if (!refazer) q = q.or(`classified_v.is.null,classified_v.neq.${cls.VERSION}`);
  if (soArea) q = q.eq("area", soArea);
  const { data, error } = await q;
  if (error) throw error;
  all.push(...((data ?? []) as unknown as Q[]));
  if (!data || data.length < 1000) break;
}
const open = all.slice(0, limite);
console.log(`${open.length} questões para classificar.`);

// Lotes de até 15 da MESMA prova (o cargo ajuda a decidir).
const batches: Q[][] = [];
for (const q of open) {
  const last = batches.at(-1);
  if (last && last.length < 15 && last[0].source_exam_id === q.source_exam_id) last.push(q);
  else batches.push([q]);
}

const tot = { ok: 0, semAssunto: 0, mudouArea: 0, falhas: 0, usd: 0, lotes: 0 };
let parar = false;

async function classificar(b: Q[]) {
  for (let tentativa = 0; tentativa < 7 && !parar; tentativa++) {
    try {
      const r = await runTask({
        task: "classificar_prova",
        promptVersion: cls.VERSION,
        system: cls.system,
        input: cls.buildInput({
          cargo: b[0].source_exams.cargo ?? b[0].source_exams.title,
          questoes: b.map((q) => {
            // O texto de apoio vem colado no enunciado: manda o começo dele + a pergunta.
            const s =
              q.support_text && q.stem.startsWith(q.support_text)
                ? `${q.support_text.slice(0, 200)} […]
${q.stem.slice(q.support_text.length).trim()}`
                : q.stem;
            return { numero: q.number, disciplina: q.part_name, enunciado: s, alternativas: q.options };
          }),
        }),
        schema: cls.schema,
      });
      tot.usd += r.usage.costUsd;
      for (const q of b) {
        const a = r.data.questoes.find((x) => x.numero === q.number);
        if (!a || !(a.area in AREAS)) {
          tot.falhas++;
          continue;
        }
        const sub = canonSubtopic(a.area, a.assunto);
        if (!sub) tot.semAssunto++;
        if (a.area !== q.area) tot.mudouArea++;
        const { error } = await db.from("source_questions").update({ area: a.area, subtopic: sub, classified_v: cls.VERSION }).eq("id", q.id);
        if (error) throw error;
        tot.ok++;
      }
      return;
    } catch (e) {
      const msg = String((e as Error).message);
      console.log(`
✗ ${msg.slice(0, 140)}`);
      if (!/quota|rate|429|limit/i.test(msg)) return; // erro do lote: segue para o próximo
      await sleep(65_000);
    }
  }
  parar = true;
  console.log("Cota acabou; o resto fica para a próxima rodada.");
}

// Alguns lotes ao mesmo tempo (a IA paga aguenta; no Groq grátis use ACERVO_PARALELO=1).
const PARALELO = Math.max(1, Number(process.env.ACERVO_PARALELO ?? 4));
let next = 0;
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    while (!parar && next < batches.length) {
      await classificar(batches[next++]);
      tot.lotes++;
      process.stdout.write(`
${tot.lotes}/${batches.length} lotes · ${tot.ok} classificadas · área corrigida em ${tot.mudouArea} · US$ ${tot.usd.toFixed(3)}   `);
      await sleep(Number(process.env.ACERVO_PAUSA_MS ?? 300));
    }
  }),
);
