/**
 * Conferência automática das questões INÉDITAS em revisão: outro modelo (Groq; Cerebras quando a cota do Groq acaba,
 * ambos grátis) resolve às cegas. A questão é APROVADA sozinha só quando:
 *   - a outra IA, sem ver a referência, marca a mesma alternativa sem apontar problema;
 *   - com confiança ≥ 0,9 quando a referência é texto oficial (lei, resolução) e ≥ 0,95 quando é a aula guiada
 *     (conteúdo feito por IA: exige mais certeza; a revisão humana olha uma amostra dessas).
 * O resto continua em revisão (Admin → Revisar questões) com a segunda opinião anotada.
 *
 *   npm run questions:conferir                    # todas as em revisão ainda não conferidas
 *   npm run questions:conferir -- --so pg26-      # só assuntos cujo slug contém o trecho
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const conferir = await import("../../src/ai/prompts/conferir-gabarito");

const L = "ABCDE";
const MIN = 0.9;
const MIN_AULA = 0.95;
const args = process.argv.slice(2);
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : "";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Q = {
  id: string;
  stem: string;
  options: string[];
  correct_index: number;
  source_ref: { ref?: string } | null;
  topics: { slug: string; title: string };
};
const open: Q[] = [];
for (let from = 0; ; from += 1000) {
  let q = db
    .from("questions")
    .select("id, stem, options, correct_index, source_ref, topics!inner(slug, title)")
    .is("owner_id", null)
    .eq("status", "em_revisao")
    .is("auto_check", null)
    .order("topic_id")
    .range(from, from + 999);
  if (so) q = q.like("topics.slug", `%${so}%`);
  const { data, error } = await q;
  if (error) throw error;
  open.push(...((data ?? []) as unknown as Q[]));
  if (!data || data.length < 1000) break;
}
console.log(`${open.length} inéditas para conferir.`);

const tot = { aprovadas: 0, revisar: 0 };
let task: "conferir_gabarito" | "conferir_gabarito_reserva" = "conferir_gabarito";
const temReserva = !!process.env.CEREBRAS_API_KEY;
let waits = 0;
for (let i = 0; i < open.length; i += 6) {
  const batch = open.slice(i, i + 6);
  try {
    const r = await runTask({
      task,
      promptVersion: conferir.VERSION,
      system: conferir.system,
      input: conferir.buildInput({
        prova: `Questões inéditas de concurso de professor — assunto: ${batch[0].topics.title}`,
        questoes: batch.map((q, k) => ({ numero: k + 1, enunciado: q.stem, alternativas: q.options })),
      }),
      schema: conferir.schema,
    });
    for (const [k, q] of batch.entries()) {
      const a = r.data.respostas.find((x) => x.numero === k + 1);
      const idx = a ? L.indexOf(a.letra.trim().toUpperCase().charAt(0)) : -1;
      const oficial = !!q.source_ref?.ref && q.source_ref.ref !== "aula";
      const agree = idx === q.correct_index;
      const ok = !!a && agree && a.confianca >= (oficial ? MIN : MIN_AULA) && !a.depende_de_imagem && !a.problema.trim();
      const check = {
        modelo: r.model,
        letra: idx >= 0 ? L[idx] : null,
        confianca: a?.confianca ?? null,
        problema: a?.problema || null,
        concorda: agree,
        referencia_oficial: oficial,
        em: new Date().toISOString(),
      };
      await db
        .from("questions")
        .update(ok ? { auto_check: check, status: "aprovada", reviewed_at: new Date().toISOString() } : { auto_check: check })
        .eq("id", q.id)
        .eq("status", "em_revisao");
      if (ok) tot.aprovadas++;
      else tot.revisar++;
    }
    waits = 0;
    process.stdout.write(`\r${Math.min(i + 6, open.length)}/${open.length}  aprovadas ${tot.aprovadas} · para revisão ${tot.revisar}   `);
    await sleep(1500);
  } catch (e) {
    const msg = String((e as Error).message);
    console.log(`\n✗ ${msg.slice(0, 140)}`);
    if (/quota|rate|429|limit/i.test(msg)) {
      if (task === "conferir_gabarito" && temReserva && /per day|TPD|RPD/i.test(msg)) {
        console.log("Cota diária do Groq acabou: seguindo com o conferente reserva (Cerebras).");
        task = "conferir_gabarito_reserva";
        i -= 6;
        continue;
      }
      if (++waits > 6) {
        console.log("Cotas grátis dos conferentes acabaram por hoje; o resto fica para a próxima rodada.");
        break;
      }
      await sleep(65_000);
      i -= 6;
    }
  }
}
console.log(`\nPronto: ${tot.aprovadas} aprovadas sozinhas · ${tot.revisar} esperando revisão (Admin → Revisar questões).`);
