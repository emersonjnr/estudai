"use server";

import { z } from "zod";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { blockedReason } from "@/lib/data/access";
import { getPrimerFor, type Primer } from "@/lib/data/primers";
import { runTask } from "@/ai/client";
import * as primeiro from "@/ai/prompts/primeiro-contato";
import { log } from "@/lib/log";

/**
 * Gera o primeiro contato de um assunto do catálogo (uma vez; depois todos os alunos leem o mesmo).
 * Usa o material de referência do assunto quando existe (prefere o validado). Custo da plataforma, não da cota do aluno.
 */
export async function generatePrimer(userTopicId: string): Promise<{ ok: true; primer: Primer; grounded: boolean } | { ok: false; message: string }> {
  if (!z.uuid().safeParse(userTopicId).success) return { ok: false, message: "Assunto inválido." };
  const { supabase, userId } = await requireUser();
  const blocked = await blockedReason(supabase, userId, "estudar");
  if (blocked) return { ok: false, message: blocked };
  const info = await getPrimerFor(userTopicId);
  if (!info) return { ok: false, message: "Assunto não encontrado." };
  if (info.primer) return { ok: true, primer: info.primer, grounded: info.grounded };
  if (!info.topicId) return { ok: false, message: "Este assunto foi criado por você: use o vídeo ou o material do edital para o primeiro contato." };

  const db = createAdminClient();
  const { data: mats } = await db
    .from("materials")
    .select("id, text, status")
    .eq("topic_id", info.topicId)
    .order("status", { ascending: false })
    .limit(3);
  const mat = (mats ?? []).sort((a, b) => Number(b.status === "validado") - Number(a.status === "validado"))[0];
  try {
    const r = await runTask({
      task: "primeiro_contato",
      promptVersion: primeiro.VERSION,
      system: primeiro.system,
      input: primeiro.buildInput({
        assunto: info.title,
        materia: info.part,
        concurso: info.exam,
        material: (mat?.text as string | undefined) ?? undefined,
      }),
      schema: primeiro.schema,
      userId,
    });
    await db
      .from("topic_primers")
      .upsert({
        topic_id: info.topicId,
        content: r.data,
        grounded: Boolean(mat),
        material_id: (mat?.id as string | undefined) ?? null,
        prompt_version: primeiro.VERSION,
      });
    log.info("primer.generated", { user: userId, grounded: Boolean(mat) });
    return { ok: true, primer: r.data, grounded: Boolean(mat) };
  } catch (e) {
    log.warn("primer.failed", { user: userId }, e);
    return { ok: false, message: "Não consegui preparar agora. Tente de novo em instantes, ou use o vídeo." };
  }
}
