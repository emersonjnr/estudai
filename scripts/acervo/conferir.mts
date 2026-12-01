/**
 * Conferência automática das respostas da IA nas provas anteriores (questões sem gabarito oficial).
 * Um segundo modelo, de outra família (Groq, grátis), resolve às cegas. A questão é APROVADA sozinha quando:
 *   - as duas IAs dão a mesma letra, as duas com confiança ≥ 0,9;
 *   - não depende de imagem/destaque/texto ausente e ninguém apontou problema.
 * Quando a cota diária do Groq acaba, segue com o mesmo modelo na Cerebras (grátis), se CEREBRAS_API_KEY estiver no .env.local.
 * O resto continua em rascunho para revisão humana (Admin → Provas anteriores), com a segunda opinião anotada.
 *
 *   npm run acervo:conferir
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const conferir = await import("../../src/ai/prompts/conferir-gabarito");

const L = "ABCDE";
const MIN = 0.9;
// Sinais de que a questão depende de algo que o texto não traz.
const VISUAL =
  /\b(imagem|figura|gr[áa]fico|tirinha|charge|quadrinho|[áa]baco|ilustra|destacad[oa]s?|em destaque|sublinhad|abaixo representad|observe a|na tabela)\b/i;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Q = {
  id: string;
  number: number;
  stem: string;
  options: string[];
  correct_index: number;
  answer_confidence: number | null;
  explanation: string | null;
  source_exam_id: string;
  source_exams: { title: string };
};
const { data } = await db
  .from("source_questions")
  .select("id, number, stem, options, correct_index, answer_confidence, explanation, source_exam_id, source_exams(title)")
  .eq("answer_source", "ia")
  .eq("review_status", "rascunho")
  .is("auto_check", null)
  .not("correct_index", "is", null)
  .order("source_exam_id")
  .order("number")
  .limit(2000);
const open = (data ?? []) as unknown as Q[];
console.log(`${open.length} respostas da IA para conferir.`);

const tot = { aprovadas: 0, revisar: 0 };
let waits = 0;
// Começa no Groq; quando a cota DIÁRIA dele acaba, passa para a reserva (Cerebras, grátis) se houver chave.
let task: "conferir_gabarito" | "conferir_gabarito_reserva" = "conferir_gabarito";
const temReserva = !!process.env.CEREBRAS_API_KEY;
for (let i = 0; i < open.length; i += 6) {
  const batch = open.slice(i, i + 6);
  try {
    const r = await runTask({
      task,
      promptVersion: conferir.VERSION,
      system: conferir.system,
      input: conferir.buildInput({
        prova: batch[0].source_exams.title,
        questoes: batch.map((q) => ({ numero: q.number, enunciado: q.stem, alternativas: q.options })),
      }),
      schema: conferir.schema,
    });
    for (const q of batch) {
      const a = r.data.respostas.find((x) => x.numero === q.number);
      const idx = a ? L.indexOf(a.letra.trim().toUpperCase().charAt(0)) : -1;
      const visual = VISUAL.test(q.stem) || q.options.some((o) => !o.trim()) || /⚠️/.test(q.explanation ?? "");
      const agree = idx === q.correct_index;
      const ok = !!a && agree && a.confianca >= MIN && (q.answer_confidence ?? 0) >= MIN && !a.depende_de_imagem && !a.problema.trim() && !visual;
      const check = {
        modelo: r.model,
        letra: idx >= 0 ? L[idx] : null,
        confianca: a?.confianca ?? null,
        depende_de_imagem: a?.depende_de_imagem ?? null,
        problema: a?.problema || null,
        concorda: agree,
        sinal_visual: visual,
        em: new Date().toISOString(),
      };
      await db
        .from("source_questions")
        .update(ok ? { auto_check: check, review_status: "aprovada", reviewed_at: new Date().toISOString() } : { auto_check: check })
        .eq("id", q.id)
        .eq("review_status", "rascunho");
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
        waits = 0;
        i -= 6;
        continue;
      }
      // Limite do plano grátis é por minuto (e por dia): espera e tenta o mesmo lote; depois de várias seguidas, para.
      if (++waits > 6) {
        console.log(
          temReserva
            ? "Cotas grátis dos conferentes acabaram por hoje; o resto fica para a próxima rodada."
            : "Cota grátis do conferente acabou por hoje (sem CEREBRAS_API_KEY não há reserva); o resto fica para a próxima rodada.",
        );
        break;
      }
      await sleep(65_000);
      i -= 6;
      continue;
    }
  }
}
console.log(`\nPronto: ${tot.aprovadas} aprovadas sozinhas · ${tot.revisar} esperando revisão (Admin → Provas anteriores).`);
