import "server-only";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import type { Output as Primer } from "@/ai/prompts/primeiro-contato";

export type { Primer };

/** Assunto do aluno + primeiro contato já pronto (se houver). Lê o assunto com a sessão do aluno (RLS = só o dele). */
export async function getPrimerFor(userTopicId: string) {
  const { supabase } = await requireUser();
  const { data: t } = await supabase
    .from("user_topics")
    .select("id, title, topic_id, user_parts(name, user_exams(title))")
    .eq("id", userTopicId)
    .maybeSingle();
  if (!t) return null;
  const part = t.user_parts as unknown as { name: string; user_exams: { title: string } | null } | null;
  const base = {
    userTopicId: t.id as string,
    title: t.title as string,
    part: part?.name ?? "",
    exam: part?.user_exams?.title ?? "",
    topicId: (t.topic_id as string | null) ?? null,
  };
  if (!base.topicId) return { ...base, primer: null as Primer | null, grounded: false };
  const { data: p } = await createAdminClient().from("topic_primers").select("content, grounded").eq("topic_id", base.topicId).maybeSingle();
  return { ...base, primer: (p?.content as Primer | undefined) ?? null, grounded: Boolean(p?.grounded) };
}
