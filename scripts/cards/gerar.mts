/**
 * Cards automáticos do catálogo: 8 a 10 flashcards por assunto, feitos da aula guiada (topic_lessons → topic_cards).
 * Uma vez por assunto, servem a todos os alunos (entram no baralho quando o aluno estuda o assunto ou ele chega no plano).
 *
 *   npx tsx scripts/cards/gerar.mts                 # todos os assuntos com aula e ainda sem cards
 *   npx tsx scripts/cards/gerar.mts --limite 5      # teste
 *
 * Pago (Luna, ~US$ 0,001 por assunto) com AI_MODE=prod; grátis (Groq) com AI_MODE=dev.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const prompt = await import("../../src/ai/prompts/cards-do-assunto");
const { lessonAsText } = await import("../../src/corpus/lesson-text");

const args = process.argv.slice(2);
const limite = args.includes("--limite") ? Number(args[args.indexOf("--limite") + 1]) : Infinity;
const PARALELO = Number(process.env.CARDS_PARALELO ?? 4);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

async function all<T>(q: (a: number, b: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const out: T[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await q(f, f + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

const lessons = await all<{ topic_id: string; content: unknown; topics: { title: string } }>(
  (a, b) => db.from("topic_lessons").select("topic_id, content, topics!inner(title)").order("topic_id").range(a, b) as never,
);
const done = new Set(
  (await all<{ topic_id: string }>((a, b) => db.from("topic_cards").select("topic_id").order("topic_id").range(a, b))).map((r) => r.topic_id),
);
const open = lessons.filter((l) => !done.has(l.topic_id)).slice(0, limite);
console.log(`${open.length} assuntos para gerar cards (${done.size} já têm).`);

const tot = { assuntos: 0, cards: 0, falhas: 0, usd: 0 };
let next = 0;
async function worker() {
  while (next < open.length) {
    const l = open[next++];
    try {
      const r = await runTask({
        task: "cards_do_assunto",
        promptVersion: prompt.VERSION,
        system: prompt.system,
        input: prompt.buildInput({ assunto: l.topics.title, aula: lessonAsText(l.topics.title, l.content as never) }),
        schema: prompt.schema,
      });
      tot.usd += r.usage.costUsd;
      const cards = r.data.cards
        .map((c) => ({ q: c.pergunta.trim(), a: c.resposta.trim() }))
        .filter((c) => c.q.length >= 8 && c.a.length >= 2 && c.q.length <= 400 && c.a.length <= 600)
        .slice(0, 10);
      if (cards.length < 5) throw new Error(`só ${cards.length} cards válidos`);
      const { error } = await db
        .from("topic_cards")
        .insert(cards.map((c, i) => ({ topic_id: l.topic_id, sort: i, question: c.q, answer: c.a, prompt_version: prompt.VERSION })));
      if (error) throw error;
      tot.assuntos++;
      tot.cards += cards.length;
    } catch (e) {
      tot.falhas++;
      console.log(`  ✗ ${l.topics.title}: ${String((e as Error).message).slice(0, 120)}`);
    }
    if ((tot.assuntos + tot.falhas) % 20 === 0)
      console.log(`  ${tot.assuntos + tot.falhas}/${open.length} · ${tot.cards} cards · US$ ${tot.usd.toFixed(3)}`);
  }
}
await Promise.all(Array.from({ length: PARALELO }, worker));
console.log(`Pronto: ${tot.assuntos} assuntos · ${tot.cards} cards · ${tot.falhas} falhas · US$ ${tot.usd.toFixed(3)}.`);
