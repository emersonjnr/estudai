"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";

/** Aprova (com a alternativa escolhida pelo revisor) ou rejeita uma questão de prova anterior. */
export async function reviewPastQuestion(id: string, decision: "aprovar" | "rejeitar", correct: number | null) {
  const v = z
    .object({ id: z.uuid(), decision: z.enum(["aprovar", "rejeitar"]), correct: z.number().int().min(0).max(4).nullable() })
    .safeParse({ id, decision, correct });
  if (!v.success || (v.data.decision === "aprovar" && v.data.correct == null)) return { ok: false as const, message: "Escolha a alternativa certa." };
  const { db } = await requireAdmin();
  const { data: q } = await db.from("source_questions").select("correct_index, answer_source, options").eq("id", v.data.id).maybeSingle();
  if (!q) return { ok: false as const, message: "Questão não encontrada." };
  if (v.data.correct != null && v.data.correct >= (q.options as string[]).length) return { ok: false as const, message: "Alternativa inválida." };
  const patch =
    v.data.decision === "rejeitar"
      ? { review_status: "rejeitada", reviewed_at: new Date().toISOString() }
      : {
          review_status: "aprovada",
          correct_index: v.data.correct,
          // Se o revisor trocou a resposta da IA, a origem passa a ser a revisão humana.
          answer_source: q.answer_source === "ia" && q.correct_index !== v.data.correct ? "revisao" : (q.answer_source ?? "revisao"),
          reviewed_at: new Date().toISOString(),
        };
  const { error } = await db.from("source_questions").update(patch).eq("id", v.data.id);
  if (error) return { ok: false as const, message: "Não consegui salvar." };
  revalidatePath("/admin/provas-anteriores");
  return { ok: true as const };
}
