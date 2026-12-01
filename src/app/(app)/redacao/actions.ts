"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { blockedReason } from "@/lib/data/access";
import { essayContext } from "@/lib/data/essays";
import { runUserTask } from "@/ai/user-task";
import * as corr from "@/ai/prompts/corrigir-redacao";
import { estimateLines, finalScore, wordCount } from "@/domain/essay";
import { log } from "@/lib/log";

type R = { ok: false; message: string; upgrade?: boolean };

const input = z.object({
  themeId: z.uuid(),
  body: z.string().max(12000),
  minutes: z.number().int().min(0).max(600),
});

/** Envia a redação para correção (conta 1 da cota do mês) e abre o resultado. */
export async function submitEssay(themeId: string, body: string, minutes: number): Promise<R> {
  const v = input.safeParse({ themeId, body, minutes: Math.round(minutes) });
  if (!v.success) return { ok: false, message: "Não consegui ler a redação. Tente de novo." };
  const { supabase, userId, exam, rules, examIds } = await essayContext();
  if (!rules) return { ok: false, message: "O seu concurso não tem redação nem discursiva." };
  const blocked = await blockedReason(supabase, userId, "estudar");
  if (blocked) return { ok: false, message: blocked };

  const { data: theme } = await supabase.from("essay_themes").select("id, title, statement, exam_id").eq("id", v.data.themeId).maybeSingle();
  if (!theme || !examIds.includes(theme.exam_id as string)) return { ok: false, message: "Tema não encontrado." };

  const text = v.data.body.trim();
  const lines = estimateLines(text);
  const minLines = Math.max(5, Math.floor(rules.lines[0] / 2));
  if (lines < minLines) return { ok: false, message: `Escreva pelo menos ${minLines} linhas antes de enviar (agora: ~${lines}).` };

  const r = await runUserTask(supabase, userId, {
    task: "corrigir_redacao",
    promptVersion: corr.VERSION,
    system: corr.system,
    input: corr.buildInput({
      tipo: rules.label,
      enunciado: theme.statement as string,
      criterios: rules.criteria,
      linhas: rules.lines,
      linhasEstimadas: lines,
      minimo: rules.minNote,
      notaZero: rules.zeroRules,
      texto: text,
    }),
    schema: corr.schema,
  });
  if (!r.ok) return { ok: false, message: r.message, upgrade: r.upgrade };

  const { score, parts } = finalScore(
    rules,
    r.data.criterios.map((c) => ({ name: c.nome, score: c.nota })),
    r.data.zerada,
  );
  const { data: saved, error } = await supabase
    .from("essays")
    .insert({
      user_exam_id: exam.id,
      theme_id: theme.id,
      theme_title: theme.title,
      body: text,
      minutes: v.data.minutes,
      score,
      max_score: rules.maxScore,
      feedback: { ...r.data, parts, lines, words: wordCount(text) },
    })
    .select("id")
    .single();
  if (error || !saved) {
    log.error("redacao.save", { user: userId, code: error?.code ?? null });
    return { ok: false, message: "Corrigi, mas não consegui salvar. Copie seu texto e tente de novo." };
  }
  revalidatePath("/redacao");
  redirect(`/redacao/${saved.id}`);
}
