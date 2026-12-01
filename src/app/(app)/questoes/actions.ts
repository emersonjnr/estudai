"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { blockedReason } from "@/lib/data/access";
import { getQuestionBank } from "@/lib/data/questions";
import { encodeMixed, mixBlock, pickBlock, type BlockMode } from "@/domain/question-block";
import { pickTopicBlock } from "@/lib/data/past-exams";
import { finishSession } from "@/lib/data/actions";
import { log } from "@/lib/log";

export type QResult = { ok: false; message: string } | { ok: true };
export type AnswerResult = { ok: false; message: string } | { ok: true; correct: boolean; correctIndex: number; explanation: string | null };

const modeSchema = z.enum(["mix", "parte", "assunto", "erradas", "favoritas"]);

/** Sorteia um bloco e abre a tela de resolver. */
export async function startBlock(mode: BlockMode, filterId: string | null): Promise<QResult> {
  const m = modeSchema.safeParse(mode);
  if (!m.success || (filterId != null && !z.uuid().safeParse(filterId).success)) return { ok: false, message: "Escolha válida, por favor." };
  const bank = await getQuestionBank();
  const ids = pickBlock(bank.pool, bank.history, m.data, filterId);
  // Por assunto: um bloco só com questões de provas reais (~60%) e inéditas (~40%).
  if (m.data === "assunto" && filterId) {
    const mixed = mixBlock(await pickTopicBlock(filterId), ids);
    if (mixed.length) redirect(`/questoes/bloco?ids=${encodeMixed(mixed)}&t=${filterId}`);
  }
  if (!ids.length) {
    const msg: Record<BlockMode, string> = {
      mix: "Ainda não há questões revisadas para o seu edital. Elas chegam aos poucos, conferidas uma a uma.",
      parte: "Ainda não há questões revisadas desta parte.",
      assunto: "Ainda não há questões deste assunto, nem inéditas nem de provas anteriores.",
      erradas: "Você não tem questões erradas para refazer. 🎉",
      favoritas: "Você ainda não favoritou nenhuma questão.",
    };
    return { ok: false, message: msg[m.data] };
  }
  redirect(`/questoes/bloco?ids=${ids.join(",")}`);
}

/** Corrige no servidor (o aluno não lê o gabarito) e guarda a tentativa. */
export async function answerQuestion(questionId: string, chosen: number): Promise<AnswerResult> {
  const v = z.object({ id: z.uuid(), chosen: z.number().int().min(0).max(4) }).safeParse({ id: questionId, chosen });
  if (!v.success) return { ok: false, message: "Resposta inválida." };
  const { supabase, userId } = await requireUser();
  const blocked = await blockedReason(supabase, userId, "estudar");
  if (blocked) return { ok: false, message: blocked };
  // Só corrige questão que o aluno pode ver (RLS: aprovada ou dele).
  const { data: visible } = await supabase.from("questions").select("id").eq("id", v.data.id).maybeSingle();
  if (!visible) return { ok: false, message: "Questão não encontrada." };
  const { data: key, error } = await createAdminClient().from("questions").select("correct_index, explanation").eq("id", v.data.id).single();
  if (error || !key) {
    log.error("questoes.key", { user: userId, code: error?.code });
    return { ok: false, message: "Não consegui corrigir agora. Tente de novo." };
  }
  const correct = key.correct_index === v.data.chosen;
  const { error: insErr } = await supabase.from("question_attempts").insert({ question_id: v.data.id, chosen_index: v.data.chosen, correct });
  if (insErr) log.error("questoes.attempt", { user: userId, code: insErr.code });
  return { ok: true, correct, correctIndex: key.correct_index as number, explanation: (key.explanation as string | null) ?? null };
}

export async function toggleFavorite(questionId: string, on: boolean): Promise<QResult> {
  if (!z.uuid().safeParse(questionId).success) return { ok: false, message: "Questão inválida." };
  const { supabase, userId } = await requireUser();
  const { error } = on
    ? await supabase.from("question_favorites").upsert({ question_id: questionId }, { onConflict: "user_id,question_id", ignoreDuplicates: true })
    : await supabase.from("question_favorites").delete().eq("question_id", questionId);
  if (error) {
    log.error("questoes.favorite", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui salvar a favorita." };
  }
  return { ok: true };
}

/** Lança o bloco no progresso: uma sessão do Método Reverso (etapa ① feita) por assunto. */
export async function logBlock(perTopic: { userTopicId: string; q: number; ok: number }[]): Promise<QResult> {
  const list = z
    .array(z.object({ userTopicId: z.uuid(), q: z.number().int().min(1).max(50), ok: z.number().int().min(0).max(50) }))
    .max(20)
    .safeParse(perTopic);
  if (!list.success) return { ok: false, message: "Nada para lançar." };
  for (const t of list.data) {
    const r = await finishSession({ topicId: t.userTopicId, steps: [true, false, false], questions: t.q, correct: Math.min(t.ok, t.q) });
    if (!r.ok) return r;
  }
  return { ok: true };
}
