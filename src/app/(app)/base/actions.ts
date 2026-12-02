"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { getActiveExam } from "@/lib/data/queries";
import { syncBaseCourses } from "@/lib/data/base-courses";
import { getQuestionBank } from "@/lib/data/questions";
import { courseBySlug, courseOfSlug } from "@/domain/base-courses";
import { todayISO } from "@/domain/study";
import { log } from "@/lib/log";

type R = { ok: false; message: string } | { ok: true; message?: string };

/** Assuntos do aluno (concurso aberto) que são lições deste curso. */
async function courseTopics(slug: string) {
  const { supabase, userId, exam } = await getActiveExam();
  const { data } = await supabase
    .from("user_topics")
    .select("id, topic_id, first_session_on, topics!inner(slug), user_parts!inner(user_exam_id, is_base)")
    .eq("user_parts.user_exam_id", exam.id)
    .eq("user_parts.is_base", true)
    .like("topics.slug", `base-${slug}-%`);
  const rows = (data ?? []) as unknown as { id: string; topic_id: string; first_session_on: string | null; topics: { slug: string } }[];
  return { supabase, userId, exam, rows: rows.filter((r) => courseOfSlug(r.topics.slug) === slug) };
}

const refresh = () => {
  revalidatePath("/base", "layout");
  revalidatePath("/jornada");
  revalidatePath("/edital");
  revalidatePath("/");
};

/** "Já sei": marca todas as lições do curso como estudadas e dominadas (sem revisões); sai do plano. */
export async function markCourseDone(slug: string): Promise<R> {
  if (!courseBySlug(slug)) return { ok: false, message: "Curso não encontrado." };
  const { supabase, userId, rows } = await courseTopics(slug);
  if (!rows.length) return { ok: false, message: "Este curso não está na sua trilha." };
  const today = todayISO();
  const pending = rows.filter((r) => !r.first_session_on).map((r) => r.id);
  const all = rows.map((r) => r.id);
  const a = await supabase.from("user_topics").update({ status: "dominado", rev_24h: true, rev_7d: true, rev_30d: true }).in("id", all);
  const b = pending.length ? await supabase.from("user_topics").update({ first_session_on: today }).in("id", pending) : { error: null };
  if (a.error || b.error) {
    log.error("base.done", { user: userId, code: a.error?.code ?? b.error?.code ?? null });
    return { ok: false, message: "Não consegui marcar agora. Tente de novo." };
  }
  refresh();
  return { ok: true, message: "Curso marcado como concluído. Ele sai do seu plano. ✓" };
}

/** Desfaz o "Já sei": as lições ainda não estudadas de verdade (sem sessão) voltam para o plano. */
export async function reopenCourse(slug: string): Promise<R> {
  if (!courseBySlug(slug)) return { ok: false, message: "Curso não encontrado." };
  const { supabase, userId, rows } = await courseTopics(slug);
  const ids = rows.map((r) => r.id);
  if (!ids.length) return { ok: false, message: "Este curso não está na sua trilha." };
  const { data: sess } = await supabase.from("study_sessions").select("user_topic_id").in("user_topic_id", ids);
  const studied = new Set((sess ?? []).map((s) => s.user_topic_id as string));
  const back = ids.filter((id) => !studied.has(id));
  if (back.length) {
    const { error } = await supabase
      .from("user_topics")
      .update({ status: "nao", first_session_on: null, rev_24h: false, rev_7d: false, rev_30d: false })
      .in("id", back);
    if (error) {
      log.error("base.reopen", { user: userId, code: error.code });
      return { ok: false, message: "Não consegui reabrir agora." };
    }
  }
  refresh();
  return { ok: true, message: "Curso reaberto: as lições voltam para o plano." };
}

/** Coloca um curso que o edital não pedia na trilha do aluno. */
export async function addCourse(slug: string): Promise<R> {
  if (!courseBySlug(slug)) return { ok: false, message: "Curso não encontrado." };
  const { supabase, userId, exam } = await getActiveExam();
  await syncBaseCourses(supabase, createAdminClient(), userId, exam, [slug]);
  refresh();
  return { ok: true, message: "Curso adicionado à sua trilha. ✓" };
}

/** Teste rápido: 5 questões espalhadas pelas lições; acertou 4, o curso pode ser marcado como concluído. */
export async function startCourseTest(slug: string): Promise<R> {
  const course = courseBySlug(slug);
  if (!course) return { ok: false, message: "Curso não encontrado." };
  const { rows } = await courseTopics(slug);
  if (!rows.length) await addCourse(slug);
  const bank = await getQuestionBank();
  const lessonIds = new Set((await courseTopics(slug)).rows.map((r) => r.topic_id));
  // Uma questão por lição, em rodízio, até 5 (as ainda não respondidas primeiro).
  const byLesson = new Map<string, string[]>();
  for (const q of bank.pool.filter((q) => lessonIds.has(q.topicId)).sort(() => Math.random() - 0.5)) {
    const seen = bank.history.last.has(q.id);
    const list = byLesson.get(q.topicId) ?? [];
    if (seen) list.push(q.id);
    else list.unshift(q.id);
    byLesson.set(q.topicId, list);
  }
  const picked: string[] = [];
  for (let round = 0; picked.length < 5 && round < 5; round++)
    for (const list of [...byLesson.values()].sort(() => Math.random() - 0.5)) if (list[round] && picked.length < 5) picked.push(list[round]);
  if (picked.length < 3) return { ok: false, message: "As questões deste curso ainda estão sendo preparadas. Volte em instantes." };
  redirect(`/questoes/bloco?ids=${picked.join(",")}&curso=${slug}`);
}
