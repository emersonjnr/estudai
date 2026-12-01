"use server";

import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { blockedReason } from "@/lib/data/access";
import { pickAreaBlock, pickTopicBlock } from "@/lib/data/past-exams";
import { runUserTask } from "@/ai/user-task";
import * as analisar from "@/ai/prompts/analisar-texto";
import { AREAS, type Area } from "@/domain/areas";
import { log } from "@/lib/log";

type R = { ok: false; message: string } | { ok: true };
export type PastAnswer = { ok: false; message: string } | { ok: true; correct: boolean; correctIndex: number; explanation: string | null };

/** Bloco de 10 questões reais de uma matéria (Português, Matemática…), de várias provas. */
export async function startAreaBlock(area: string): Promise<R> {
  if (!(area in AREAS)) return { ok: false, message: "Matéria inválida." };
  const ids = await pickAreaBlock(area as Area);
  if (!ids.length) return { ok: false, message: "Ainda não há questões prontas desta matéria." };
  redirect(`/provas/bloco?ids=${ids.join(",")}`);
}

/** Bloco de questões reais ligadas a um assunto do edital (pelo catálogo). */
export async function startTopicPastBlock(topicId: string): Promise<R> {
  if (!z.uuid().safeParse(topicId).success) return { ok: false, message: "Assunto inválido." };
  const ids = await pickTopicBlock(topicId);
  if (!ids.length) return { ok: false, message: "Ainda não há questões de provas anteriores deste assunto." };
  redirect(`/provas/bloco?ids=${ids.join(",")}`);
}

/** Corrige no servidor (o aluno não recebe o gabarito antes de responder) e guarda a tentativa. */
export async function answerPastQuestion(id: string, chosen: number): Promise<PastAnswer> {
  const v = z.object({ id: z.uuid(), chosen: z.number().int().min(0).max(4) }).safeParse({ id, chosen });
  if (!v.success) return { ok: false, message: "Resposta inválida." };
  const { supabase, userId } = await requireUser();
  const blocked = await blockedReason(supabase, userId, "estudar");
  if (blocked) return { ok: false, message: blocked };
  const { data: q } = await createAdminClient()
    .from("source_questions")
    .select("correct_index, explanation, review_status, annulled")
    .eq("id", v.data.id)
    .maybeSingle();
  if (!q || q.review_status !== "aprovada" || q.annulled || q.correct_index == null) return { ok: false, message: "Questão indisponível." };
  const correct = q.correct_index === v.data.chosen;
  const { error } = await supabase.from("source_attempts").insert({ source_question_id: v.data.id, chosen_index: v.data.chosen, correct });
  if (error) log.error("provas.attempt", { user: userId, code: error.code });
  return { ok: true, correct, correctIndex: q.correct_index as number, explanation: (q.explanation as string | null) ?? null };
}

/**
 * "Analisar o texto" (IA+, com cota). Um texto analisado fica guardado e serve a todos os alunos:
 * se já existe, devolve sem chamar a IA e sem gastar a cota.
 */
export async function analyzePastText(id: string) {
  if (!z.uuid().safeParse(id).success) return { ok: false as const, message: "Questão inválida." };
  const { supabase, userId } = await requireUser();
  const db = createAdminClient();
  const { data: q } = await db.from("source_questions").select("support_text, review_status").eq("id", id).maybeSingle();
  if (!q?.support_text || q.review_status !== "aprovada") return { ok: false as const, message: "Esta questão não tem texto de apoio." };
  const sha = createHash("sha256")
    .update(q.support_text as string)
    .digest("hex");
  const { data: cached } = await db
    .from("text_analyses")
    .select("analysis")
    .eq("text_sha256", sha)
    .eq("prompt_version", analisar.VERSION)
    .maybeSingle();
  if (cached) {
    // Mesmo com cache, só quem tem o recurso no plano vê (separação por plano).
    const { getAccess } = await import("@/lib/data/access");
    const a = await getAccess(supabase, userId);
    const { MONTHLY_QUOTA } = await import("@/domain/quota");
    if (MONTHLY_QUOTA[a.level].analise_texto === 0)
      return { ok: false as const, message: "“Analisar o texto” faz parte do IA+ (R$ 9,99 a mais por mês).", upgrade: true };
    return { ok: true as const, data: cached.analysis as analisar.Output };
  }
  const r = await runUserTask(supabase, userId, {
    task: "analisar_texto",
    promptVersion: analisar.VERSION,
    system: analisar.system,
    input: analisar.buildInput(q.support_text as string),
    schema: analisar.schema,
  });
  if (!r.ok) return { ok: false as const, message: r.message, upgrade: r.upgrade };
  await db.from("text_analyses").upsert({ text_sha256: sha, analysis: r.data, prompt_version: analisar.VERSION });
  return { ok: true as const, data: r.data };
}
