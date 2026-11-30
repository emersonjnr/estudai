"use server";

import { z } from "zod";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { blockedReason } from "@/lib/data/access";
import { getPrimerFor, type Lesson } from "@/lib/data/primers";
import { buildLesson } from "@/corpus/lesson";
import { log } from "@/lib/log";

/** Aula guiada de um assunto do catálogo (uma vez; depois todos os alunos leem a mesma). Custo da plataforma, não da cota do aluno. */
export async function generateLesson(userTopicId: string): Promise<{ ok: true; lesson: Lesson; grounded: boolean } | { ok: false; message: string }> {
  if (!z.uuid().safeParse(userTopicId).success) return { ok: false, message: "Assunto inválido." };
  const { supabase, userId } = await requireUser();
  const blocked = await blockedReason(supabase, userId, "estudar");
  if (blocked) return { ok: false, message: blocked };
  const info = await getPrimerFor(userTopicId);
  if (!info) return { ok: false, message: "Assunto não encontrado." };
  if (info.lesson) return { ok: true, lesson: info.lesson, grounded: info.lessonGrounded };
  if (!info.topicId) return { ok: false, message: "Este assunto foi criado por você: use o vídeo ou o material do edital." };
  try {
    const r = await buildLesson(createAdminClient(), {
      topicId: info.topicId,
      title: info.title,
      part: info.part,
      exam: info.exam,
      boardSlug: info.boardSlug,
      boardName: info.boardName,
      userId,
    });
    log.info("lesson.generated", { user: userId, grounded: r.grounded, real: r.real });
    return { ok: true, lesson: r.lesson, grounded: r.grounded };
  } catch (e) {
    log.warn("lesson.failed", { user: userId }, e);
    return { ok: false, message: "Não consegui preparar a aula agora. Tente de novo em instantes." };
  }
}
