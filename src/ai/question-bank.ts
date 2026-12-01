/**
 * Banco de questões por banca: gera questões INÉDITAS no estilo de uma banca e guarda em `questions`
 * com board_id, topic_id, modelo, versão do prompt, trecho da fonte e resultado das checagens.
 *
 * Status ao salvar:
 *   - "em_revisao": passou nas regras automáticas → espera revisão humana (amostragem) antes de publicar.
 *   - "rejeitada": falhou em regra bloqueante → guardada só para análise (nunca vai para aluno).
 * Publicar ("aprovada") é sempre decisão humana.
 */
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { runTask } from "./client";
import { checkQuestion } from "./checks";
import * as gerar from "./prompts/gerar-questoes";
import { placeBlock } from "@/domain/answer-position";
import { log } from "@/lib/log";
import { styleSummary } from "@/corpus/style";
import { citaTextoAusente, limparEnunciado, limparExplicacao } from "@/domain/question-text";
import { asExamples, ragQuery, similarRealQuestions } from "@/corpus/rag";

export interface GenerateInput {
  boardSlug: string;
  topicSlug: string;
  /** Texto de referência (lei oficial, documento ou resumo validado). Única fonte permitida. */
  reference: string;
  styles: gerar.Estilo[];
  /** Questões reais parecidas (RAG) como modelo de estilo. Padrão: busca no acervo. */
  examples?: boolean;
  /** De onde veio a referência (arquivo ou "aula"), guardado na questão para rastrear e retomar mutirões. */
  refPath?: string;
}

export interface GenerateReport {
  saved: number;
  rejected: number;
  duplicates: number;
  model: string;
  costUsd: number;
  warnings: string[];
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
export const questionHash = (stem: string, correct: string) =>
  createHash("sha256")
    .update(norm(stem) + "|" + norm(correct))
    .digest("hex");

/** Perfil da banca vindo do banco (exam_boards.style_profile). */
export async function loadBoardProfile(db: SupabaseClient, boardSlug: string) {
  const { data, error } = await db.from("exam_boards").select("id, name, style_profile").eq("slug", boardSlug).single();
  if (error || !data) throw new Error(`Banca "${boardSlug}" não encontrada.`);
  const sp = (data.style_profile ?? {}) as { alternativas?: number; caracteristicas?: string[] };
  // Estatística das provas REAIS da banca (só os formatos; nenhum texto de questão vai para o prompt).
  const { data: real } = await db
    .from("source_questions")
    .select("question_style, source_exams!inner(board_id)")
    .eq("source_exams.board_id", data.id)
    .limit(3000);
  const observed = styleSummary((real ?? []).map((r) => r.question_style as string | null));
  const perfil: gerar.PerfilBanca = {
    nome: data.name,
    alternativas: sp.alternativas ?? 4,
    caracteristicas: [
      ...(sp.caracteristicas?.length ? sp.caracteristicas : ["estilo ainda não mapeado: use questões objetivas claras"]),
      ...(observed ? [observed] : []),
    ],
  };
  return { boardId: data.id as string, perfil };
}

/** `db` precisa ser o cliente de serviço (questões públicas não têm dono). */
export async function generateAndStore(db: SupabaseClient, input: GenerateInput): Promise<GenerateReport> {
  const { boardId, perfil } = await loadBoardProfile(db, input.boardSlug);
  const { data: topic, error: tErr } = await db.from("topics").select("id, title").eq("slug", input.topicSlug).single();
  if (tErr || !topic) throw new Error(`Tópico "${input.topicSlug}" não encontrado.`);

  // RAG: questões reais parecidas (de preferência da mesma banca) como modelo de formato e dificuldade.
  const real = input.examples === false ? [] : await similarRealQuestions(db, { query: ragQuery(topic.title), board: input.boardSlug, limit: 3 });
  const result = await runTask({
    task: "gerar_questoes",
    promptVersion: gerar.VERSION,
    system: gerar.buildSystem(perfil),
    input: gerar.buildInput({
      topico: topic.title,
      referencia: input.reference,
      estilos: input.styles,
      exemplos: real.length ? asExamples(real, 600) : undefined,
    }),
    schema: gerar.schema,
  });

  const qs = result.data.questoes;
  const placed = placeBlock(qs.map((q) => ({ correct: q.correta, distractors: q.distratores.slice(0, perfil.alternativas - 1) })));

  const report: GenerateReport = {
    saved: 0,
    rejected: 0,
    duplicates: 0,
    model: result.model,
    costUsd: result.usage.costUsd,
    warnings: result.data.avisos,
  };

  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const issues = checkQuestion(q, input.reference, perfil.alternativas);
    // O aluno não vê a referência: questão que cita "Texto 1/2" dela sem trazer o trecho não tem como ser respondida.
    if (citaTextoAusente(q.enunciado))
      issues.push({ code: "texto_ausente", detail: "Cita Texto 1/2 da referência sem trazer o trecho.", blocking: true });
    const blocking = issues.some((x) => x.blocking);
    const row = {
      origin: "ia",
      board_id: boardId,
      topic_id: topic.id,
      stem: limparEnunciado(q.enunciado),
      options: placed[i].options,
      correct_index: placed[i].correctIndex,
      explanation: limparExplicacao(q.explicacao),
      question_style: q.estilo,
      confidence: q.confianca === "alta" ? 0.9 : q.confianca === "media" ? 0.6 : 0.3,
      status: blocking ? "rejeitada" : "em_revisao",
      prompt_version: gerar.VERSION,
      model: result.model,
      source_ref: { topico: topic.title, trecho_da_fonte: q.trecho_da_fonte, ...(input.refPath ? { ref: input.refPath } : {}) },
      checks: issues,
      content_hash: questionHash(q.enunciado, q.correta),
    };
    const { error } = await db.from("questions").insert(row);
    if (error?.code === "23505") report.duplicates++;
    else if (error) log.error("bank.insert_failed", { board: input.boardSlug, code: error.code });
    else if (blocking) report.rejected++;
    else report.saved++;
  }
  log.info("bank.generated", {
    board: input.boardSlug,
    topic: input.topicSlug,
    saved: report.saved,
    rejected: report.rejected,
    dup: report.duplicates,
    model: report.model,
  });
  return report;
}
