import type { SupabaseClient } from "@supabase/supabase-js";
import { runTask } from "@/ai/client";
import * as aula from "@/ai/prompts/aula-guiada";
import { asExamples, ragQuery, similarRealQuestions } from "./rag";

/**
 * Monta e guarda a aula guiada de um assunto do catálogo: material de referência (prefere o validado)
 * + questões reais parecidas do acervo (RAG) → IA → topic_lessons. Usado pelo app (sob demanda) e pelo script de geração.
 * `db` precisa ser o cliente com a chave secreta.
 */
export async function buildLesson(
  db: SupabaseClient,
  p: { topicId: string; title: string; part: string; exam: string; boardSlug?: string | null; boardName?: string | null; userId?: string },
): Promise<{ lesson: aula.Output; grounded: boolean; real: number }> {
  const { data: mats } = await db.from("materials").select("id, text, status").eq("topic_id", p.topicId).limit(5);
  let mat = (mats ?? []).sort((a, b) => Number(b.status === "validado") - Number(a.status === "validado"))[0];
  if (!mat) {
    // Um material costuma cobrir vários assuntos (ex.: "Banco de dados relacional"): busca o mais parecido pelo título do assunto e da parte.
    const { data: best } = await db.rpc("best_materials", { p_query: `${p.title} ${p.part}`, p_limit: 1 });
    const top = (best as { id: string; title: string; rank: number }[] | null)?.[0];
    const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    // Aceita com ranking menor quando o material é da mesma matéria (ex.: "MATEMÁTICA PARA O BANCO DO BRASIL" para a parte "Matemática").
    const samePart = !!top && !!p.part && fold(top.title).includes(fold(p.part));
    if (top && (top.rank >= 0.25 || (samePart && top.rank >= 0.05))) {
      const { data } = await db.from("materials").select("id, text, status").eq("id", top.id).single();
      if (data) mat = data;
    }
  }
  const real = await similarRealQuestions(db, { query: ragQuery(p.title), board: p.boardSlug ?? null, limit: 4 });
  const r = await runTask({
    task: "aula_guiada",
    promptVersion: aula.VERSION,
    system: aula.system,
    input: aula.buildInput({
      assunto: p.title,
      materia: p.part,
      concurso: p.exam,
      banca: p.boardName ?? null,
      material: (mat?.text as string | undefined) ?? undefined,
      reais: real.length ? asExamples(real, 700) : undefined,
    }),
    schema: aula.schema,
    userId: p.userId,
  });
  // A alternativa certa da checagem precisa existir.
  const lesson = { ...r.data, partes: r.data.partes.filter((x) => x.checagem.correta < x.checagem.alternativas.length) };
  const { error } = await db.from("topic_lessons").upsert({
    topic_id: p.topicId,
    content: lesson,
    grounded: Boolean(mat),
    material_id: (mat?.id as string | undefined) ?? null,
    prompt_version: aula.VERSION,
  });
  if (error) throw new Error(error.message);
  return { lesson, grounded: Boolean(mat), real: real.length };
}
