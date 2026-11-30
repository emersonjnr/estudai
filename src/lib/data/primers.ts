import "server-only";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import type { Output as Primer } from "@/ai/prompts/primeiro-contato";
import type { Output as Lesson } from "@/ai/prompts/aula-guiada";

export type { Primer, Lesson };

/** Assunto do aluno + primeiro contato e aula guiada já prontos (se houver). Lê o assunto com a sessão do aluno (RLS = só o dele). */
export async function getPrimerFor(userTopicId: string) {
  const { supabase } = await requireUser();
  const { data: t } = await supabase
    .from("user_topics")
    .select("id, title, topic_id, user_parts(name, user_exams(title, exams(exam_boards(slug, name))))")
    .eq("id", userTopicId)
    .maybeSingle();
  if (!t) return null;
  const part = t.user_parts as unknown as {
    name: string;
    user_exams: { title: string; exams: { exam_boards: { slug: string; name: string } | null } | null } | null;
  } | null;
  const board = part?.user_exams?.exams?.exam_boards ?? null;
  const base = {
    userTopicId: t.id as string,
    title: t.title as string,
    part: part?.name ?? "",
    exam: part?.user_exams?.title ?? "",
    boardSlug: board?.slug ?? null,
    boardName: board?.name ?? null,
    topicId: (t.topic_id as string | null) ?? null,
  };
  if (!base.topicId) return { ...base, primer: null as Primer | null, grounded: false, lesson: null as Lesson | null, lessonGrounded: false };
  const db = createAdminClient();
  const [{ data: p }, { data: l }] = await Promise.all([
    db.from("topic_primers").select("content, grounded").eq("topic_id", base.topicId).maybeSingle(),
    db.from("topic_lessons").select("content, grounded").eq("topic_id", base.topicId).maybeSingle(),
  ]);
  return {
    ...base,
    primer: (p?.content as Primer | undefined) ?? null,
    grounded: Boolean(p?.grounded),
    lesson: (l?.content as Lesson | undefined) ?? null,
    lessonGrounded: Boolean(l?.grounded),
  };
}
