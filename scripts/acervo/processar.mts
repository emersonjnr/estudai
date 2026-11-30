/**
 * Provas anteriores a partir do acervo local (no PC do dono). Sobe só as QUESTÕES (texto), nunca o PDF.
 *
 *   npm run acervo:processar                       # tudo o que falta (prioriza Educação e provas recentes)
 *   npm run acervo:processar -- --limite 5         # só 5 provas nesta rodada
 *   npm run acervo:processar -- --so "Diretor"     # só provas cujo nome contém o trecho
 *   npm run acervo:processar -- --sem-resolver     # não pede à IA as respostas que faltam
 *
 * Por prova: (1) registra em source_exams; (2) separa as questões (IA barata, aos pedaços);
 * (3) lê o GABARITO OFICIAL do arquivo par (mesmo nome com _gabarito); (4) as que ficarem sem gabarito,
 * a IA resolve e elas ficam "rascunho" até revisão. Com gabarito oficial e questão completa: "aprovada".
 * Pode parar e continuar: o progresso fica no banco (chunks_done, answers_status). Modo grátis (Groq) por padrão.
 */
import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { ACERVO_DIR, boardSlugOf, limparMarca, type AcervoItem } from "./lib.mjs";

config({ path: ".env.local", quiet: true });
const { runTask } = await import("../../src/ai/client");
const estruturar = await import("../../src/ai/prompts/estruturar-prova");
const gabarito = await import("../../src/ai/prompts/ler-gabarito");
const resolver = await import("../../src/ai/prompts/resolver-questoes");
const { chunkExamText } = await import("../../src/corpus/chunk");
const { areaOf } = await import("../../src/domain/areas");

const args = process.argv.slice(2);
const opt = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const limite = Number(opt("--limite") ?? 9999);
const so = opt("--so");
const semResolver = args.includes("--sem-resolver");
const PAUSA = Number(process.env.ACERVO_PAUSA_MS ?? 4000);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const L = "ABCDE";
/** Tira o número da questão do começo do enunciado ("12. Segundo…" → "Segundo…"). */
const semNumero = (t: string) => t.replace(/^\s*\d{1,3}\s*[.)–-]\s+/, "");

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const items: AcervoItem[] = JSON.parse(await readFile(join(ACERVO_DIR, "indice.json"), "utf8"));
const textOf = async (id: string) => limparMarca(await readFile(join(ACERVO_DIR, "textos", `${id}.txt`), "utf8"));
const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase());
const { data: users } = await db.auth.admin.listUsers({ perPage: 200 });
const owner = users?.users.find((u) => admins.includes(u.email?.toLowerCase() ?? ""))?.id ?? null;

/** Cota do modelo grátis esgotada: para a etapa, não a rodada inteira. */
const isQuota = (e: unknown) => /429|rate limit|TPD|tokens per day/i.test(String((e as Error)?.message ?? e));
let quotaEstruturar = false;
let quotaGabarito = false;
let quotaResolver = semResolver;

// Agrupa prova + gabaritos pelo nome (Cargo_Ano_Banca_Órgão).
const keyOf = (i: AcervoItem) => [i.cargo, i.ano, i.banca, i.orgao].join("|");
const groups = new Map<string, AcervoItem[]>();
for (const i of items) groups.set(keyOf(i), [...(groups.get(keyOf(i)) ?? []), i]);

// Duplicatas: versões do mesmo caderno com o mesmo texto (Jaccard das palavras ≥ 0,9).
const wordSet = (t: string) =>
  new Set(
    fold(t)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3),
  );
function jaccard(a: Set<string>, b: Set<string>) {
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

const relevance = (i: AcervoItem) => (/(professor|educa|diretor|pedag|escritur|banc)/i.test(i.cargo ?? "") ? 0 : 1);
const provas = items
  .filter((i) => i.kind === "prova" && (!so || i.name.toLowerCase().includes(so.toLowerCase())))
  .sort((a, b) => relevance(a) - relevance(b) || (b.ano ?? 0) - (a.ano ?? 0));

async function boardId(banca: string | null) {
  const slug = banca ? boardSlugOf(banca) : "a-definir";
  const { data } = await db.from("exam_boards").select("id").eq("slug", slug).maybeSingle();
  if (data) return data.id as string;
  const { data: ins } = await db
    .from("exam_boards")
    .insert({ slug, name: banca ?? "A definir" })
    .select("id")
    .single();
  return ins!.id as string;
}

const tot = { provas: 0, questoes: 0, oficiais: 0, ia: 0, duplicadas: 0 };
const kept = new Map<string, Set<string>[]>(); // grupo → textos já aceitos (para achar duplicatas)

for (const p of provas) {
  if (tot.provas >= limite) break;

  const label = `${p.orgao ?? ""} ${p.ano ?? ""} – ${p.cargo ?? p.name}`.trim();
  const text = await textOf(p.id);

  // Duplicata de outra versão já aceita neste grupo?
  const ws = wordSet(text);
  const seen = kept.get(keyOf(p)) ?? [];
  if (seen.some((s) => jaccard(s, ws) >= 0.9)) {
    tot.duplicadas++;
    continue;
  }
  seen.push(ws);
  kept.set(keyOf(p), seen);

  // (1) Registro.
  let { data: ex } = await db.from("source_exams").select("id, chunks_done, chunks_total, answers_status").eq("sha256", p.id).maybeSingle();
  const chunks = chunkExamText(text);
  if (!ex) {
    const { data, error } = await db
      .from("source_exams")
      .insert({
        board_id: await boardId(p.banca),
        year: p.ano ?? 2000,
        title: `${label} (prova)`.slice(0, 200),
        cargo: p.cargo,
        kind: "prova",
        org_label: p.orgao,
        source_url: `acervo local: ${p.name}`,
        acervo_name: p.name,
        sha256: p.id,
        text_chars: text.length,
        uploaded_by: owner,
        chunks_total: chunks.length,
        chunks_done: 0,
        extraction_status: chunks.length ? "pendente" : "escaneado",
      })
      .select("id, chunks_done, chunks_total, answers_status")
      .single();
    if (error) {
      console.log(`✗ ${p.name}: ${error.message}`);
      continue;
    }
    ex = data;
  }
  if (!ex) continue;
  tot.provas++;
  console.log(`\n▶ ${label} [${p.banca}]`);

  // (2) Questões, pedaço por pedaço.
  for (let i = ex.chunks_done as number; i < chunks.length && !quotaEstruturar; i++) {
    try {
      const r = await runTask({
        task: "estruturar_prova_texto",
        promptVersion: estruturar.VERSION,
        system: estruturar.system,
        input: estruturar.buildInput(chunks[i]),
        schema: estruturar.schema,
      });
      const rows = r.data.questoes
        .filter((q) => q.enunciado.trim() && q.alternativas.length >= 2)
        .map((q) => ({
          source_exam_id: ex!.id,
          number: q.numero,
          part_name: q.disciplina,
          stem: q.texto_base ? `${q.texto_base}\n\n${semNumero(q.enunciado)}` : semNumero(q.enunciado),
          // Texto de apoio longo (interpretação): guardado à parte para "Analisar o texto".
          support_text: q.texto_base && q.texto_base.length > 200 ? q.texto_base : null,
          options: q.alternativas,
          question_style: q.estilo === "outro" ? null : q.estilo,
          area: areaOf(q.disciplina, q.enunciado, p.cargo ?? ""),
          extraction_confidence: q.alternativas.length >= 4 ? 0.8 : 0.4,
          review_status: "rascunho",
        }));
      if (rows.length) await db.from("source_questions").upsert(rows, { onConflict: "source_exam_id,number", ignoreDuplicates: true });
      await db
        .from("source_exams")
        .update({ chunks_done: i + 1, extraction_status: i + 1 >= chunks.length ? "extraida" : "pendente" })
        .eq("id", ex.id);
      process.stdout.write(`  pedaço ${i + 1}/${chunks.length}: ${rows.length} questões\n`);
      await sleep(PAUSA);
    } catch (e) {
      if (isQuota(e)) {
        quotaEstruturar = true;
        console.log("  ⏸ cota grátis do modelo de organizar acabou por hoje.");
      } else console.log(`  ✗ pedaço ${i + 1}: ${String((e as Error).message).slice(0, 120)}`);
    }
  }

  const { data: qs } = await db
    .from("source_questions")
    .select("id, number, stem, options, correct_index, annulled, answer_source")
    .eq("source_exam_id", ex.id)
    .order("number");
  const questions = qs ?? [];
  tot.questoes += questions.length;
  if (!questions.length) continue;

  // (3) Gabarito oficial: arquivo par do mesmo grupo (prova_2 ↔ gabarito_2 primeiro).
  if (!ex.answers_status && !quotaGabarito) {
    const suffix = /_(\d+)\.pdf$/i.exec(p.name)?.[1] ?? "";
    const gabs = (groups.get(keyOf(p)) ?? [])
      .filter((g) => g.kind === "gabarito")
      .sort((a, b) => Number(!a.name.includes(`_${suffix}.`)) - Number(!b.name.includes(`_${suffix}.`)));
    for (const g of gabs) {
      try {
        const r = await runTask({
          task: "ler_gabarito",
          promptVersion: gabarito.VERSION,
          system: gabarito.system,
          input: gabarito.buildInput({
            cargo: `${p.cargo} (${p.orgao}, ${p.ano}, ${p.banca})`,
            numeros: questions.map((q) => q.number),
            texto: await textOf(g.id),
          }),
          schema: gabarito.schema,
        });
        const byNum = new Map(r.data.respostas.map((a) => [a.numero, a]));
        const hits = questions.filter((q) => byNum.has(q.number)).length;
        if (!r.data.encontrado || hits < questions.length * 0.5) continue;
        let n = 0;
        for (const q of questions) {
          const a = byNum.get(q.number);
          if (!a) continue;
          const idx = a.letra ? L.indexOf(a.letra.trim().toUpperCase().charAt(0)) : -1;
          const opts = q.options as string[];
          const complete = opts.length >= 4 && (q.stem as string).length > 20;
          const patch = a.anulada
            ? { annulled: true, correct_index: null, answer_source: "gabarito", review_status: "rejeitada" }
            : idx >= 0 && idx < opts.length
              ? { correct_index: idx, answer_source: "gabarito", answer_confidence: 1, review_status: complete ? "aprovada" : "rascunho" }
              : null;
          if (!patch) continue;
          await db.from("source_questions").update(patch).eq("id", q.id);
          n++;
        }
        tot.oficiais += n;
        console.log(`  gabarito oficial (${g.name.slice(-40)}${r.data.bloco ? ` · ${r.data.bloco}` : ""}): ${n} respostas`);
        await db
          .from("source_exams")
          .update({ answers_status: "oficial", answer_key_url: `acervo local: ${g.name}` })
          .eq("id", ex.id);
        ex.answers_status = "oficial";
        break;
      } catch (e) {
        if (isQuota(e)) {
          quotaGabarito = true;
          console.log("  ⏸ cota grátis do modelo de gabarito acabou por hoje.");
          break;
        }
        console.log(`  ✗ gabarito ${g.name.slice(-40)}: ${String((e as Error).message).slice(0, 100)}`);
      }
      await sleep(PAUSA);
    }
  }

  // (4) Sem gabarito: a IA resolve (fica em rascunho para revisão).
  if (!quotaResolver) {
    const { data: open } = await db
      .from("source_questions")
      .select("id, number, stem, options")
      .eq("source_exam_id", ex.id)
      .is("correct_index", null)
      .eq("annulled", false)
      .order("number");
    for (let i = 0; i < (open ?? []).length && !quotaResolver; i += 6) {
      const batch = open!.slice(i, i + 6);
      try {
        const r = await runTask({
          task: "resolver_questoes",
          promptVersion: resolver.VERSION,
          system: resolver.system,
          input: resolver.buildInput({
            prova: label,
            questoes: batch.map((q) => ({ numero: q.number, enunciado: q.stem, alternativas: q.options as string[] })),
          }),
          schema: resolver.schema,
        });
        for (const a of r.data.respostas) {
          const q = batch.find((x) => x.number === a.numero);
          const idx = L.indexOf(a.letra.trim().toUpperCase().charAt(0));
          if (!q || idx < 0 || idx >= (q.options as string[]).length) continue;
          await db
            .from("source_questions")
            .update({
              correct_index: idx,
              answer_source: "ia",
              answer_confidence: Math.round(a.confianca * 100) / 100,
              explanation: a.problema ? `${a.explicacao}\n\n⚠️ ${a.problema}` : a.explicacao,
              review_status: "rascunho",
            })
            .eq("id", q.id);
          tot.ia++;
        }
        await sleep(PAUSA);
      } catch (e) {
        if (isQuota(e)) {
          quotaResolver = true;
          console.log("  ⏸ cota grátis do modelo de resolver acabou por hoje.");
        } else console.log(`  ✗ resolver: ${String((e as Error).message).slice(0, 100)}`);
      }
    }
    const { count: semResposta } = await db
      .from("source_questions")
      .select("id", { count: "exact", head: true })
      .eq("source_exam_id", ex.id)
      .is("correct_index", null)
      .eq("annulled", false);
    const { count: daIa } = await db
      .from("source_questions")
      .select("id", { count: "exact", head: true })
      .eq("source_exam_id", ex.id)
      .eq("answer_source", "ia");
    const status = ex.answers_status === "oficial" ? (daIa ? "misto" : "oficial") : semResposta ? "sem_gabarito" : "ia";
    await db.from("source_exams").update({ answers_status: status }).eq("id", ex.id);
  }
  if (quotaEstruturar && quotaGabarito && quotaResolver) {
    console.log("\nCotas grátis de hoje acabaram. Rode de novo amanhã: continua de onde parou.");
    break;
  }
}

console.log(
  `\nRodada: ${tot.provas} provas · ${tot.questoes} questões · ${tot.oficiais} com gabarito oficial · ${tot.ia} respondidas pela IA (para revisão) · ${tot.duplicadas} versões repetidas puladas.`,
);
