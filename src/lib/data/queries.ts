import "server-only";
import { redirect } from "next/navigation";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { syncBaseCourses } from "./base-courses";
import { log } from "@/lib/log";
import type { Card, StudySession, UserExam, UserPart, UserTopic } from "./types";

/** Edital ativo do aluno; sem edital → onboarding. */
export async function getActiveExam() {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("user_exams")
    .select("id, exam_id, title, exam_date, base_synced_at")
    .eq("is_current", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<UserExam>();
  if (error) log.error("db.active_exam", { user: userId, code: error.code });
  if (!data) redirect("/comecar");
  return { supabase, userId, exam: data };
}

export async function getEdital() {
  const { supabase, userId, exam } = await getActiveExam();
  // Cursos base que este edital pede (uma vez; depois só as lições novas).
  await syncBaseCourses(supabase, createAdminClient(), userId, exam).catch((e) =>
    log.error("base.sync_failed", { user: userId, code: String(e?.message ?? e).slice(0, 80) }),
  );
  const [parts, topics, sessions, cards] = await Promise.all([
    supabase
      .from("user_parts")
      .select("id, name, color, questions_count, weight, sort, is_base")
      .eq("user_exam_id", exam.id)
      .order("sort")
      .returns<UserPart[]>(),
    supabase
      .from("user_topics")
      .select(
        "id, user_part_id, topic_id, title, priority, status, rev_24h, rev_7d, rev_30d, first_session_on, created_at, sort, user_parts!inner(user_exam_id)",
      )
      .eq("user_parts.user_exam_id", exam.id)
      // Ordem escolhida pelo aluno; sem ordem, a do edital (criação).
      .order("sort", { ascending: true, nullsFirst: false })
      .order("created_at")
      .returns<UserTopic[]>(),
    supabase.from("study_sessions").select("id, user_topic_id, day, steps_done, questions_count, correct_count").returns<StudySession[]>(),
    supabase.from("cards").select("id, user_topic_id, due").returns<Pick<Card, "id" | "user_topic_id" | "due">[]>(),
  ]);
  for (const [name, r] of Object.entries({ parts, topics, sessions, cards })) {
    if (r.error) log.error("db.edital", { user: userId, part: name, code: r.error.code });
  }
  return {
    supabase,
    userId,
    exam,
    parts: parts.data ?? [],
    topics: topics.data ?? [],
    sessions: sessions.data ?? [],
    cards: cards.data ?? [],
  };
}

export async function getTopic(id: string) {
  const { supabase, userId } = await requireUser();
  const [topic, notes, cards, sessions] = await Promise.all([
    supabase
      .from("user_topics")
      .select("id, user_part_id, topic_id, title, priority, status, rev_24h, rev_7d, rev_30d, first_session_on, created_at, user_parts(name, color)")
      .eq("id", id)
      .maybeSingle<UserTopic & { user_parts: { name: string; color: string } | null }>(),
    supabase.from("notes").select("html, updated_at").eq("user_topic_id", id).maybeSingle<{ html: string; updated_at: string }>(),
    supabase
      .from("cards")
      .select("id, user_topic_id, type, question, answer, options, correct_index, explanation, srs, due")
      .eq("user_topic_id", id)
      .order("created_at")
      .returns<Card[]>(),
    supabase
      .from("study_sessions")
      .select("id, user_topic_id, day, steps_done, questions_count, correct_count")
      .eq("user_topic_id", id)
      .returns<StudySession[]>(),
  ]);
  if (topic.error) log.error("db.topic", { user: userId, code: topic.error.code });
  return { topic: topic.data, notes: notes.data?.html ?? "", cards: cards.data ?? [], sessions: sessions.data ?? [] };
}

export interface CardFilter {
  scope: "hoje" | "todos" | "parte" | "assunto" | "ids";
  id?: string;
  /** scope "ids": exatamente estes cards (fila do dia com teto de novos, difíceis). */
  ids?: string[];
}

/** Cards para treinar, com o título do assunto. */
export async function getTrainingCards(filter: CardFilter) {
  const { supabase, userId } = await requireUser();
  let q = supabase
    .from("cards")
    .select("id, user_topic_id, type, question, answer, options, correct_index, explanation, srs, due, user_topics!inner(title, user_part_id)")
    .order("due")
    .limit(200);
  if (filter.scope === "hoje") q = q.lte("due", new Date().toISOString());
  if (filter.scope === "assunto" && filter.id) q = q.eq("user_topic_id", filter.id);
  if (filter.scope === "parte" && filter.id) q = q.eq("user_topics.user_part_id", filter.id);
  if (filter.scope === "ids") q = q.in("id", (filter.ids ?? []).slice(0, 200).concat("00000000-0000-0000-0000-000000000000"));
  const { data, error } = await q.returns<(Card & { user_topics: { title: string; user_part_id: string } })[]>();
  if (error) log.error("db.training_cards", { user: userId, code: error.code });
  return data ?? [];
}

export async function countDueCards() {
  const { supabase } = await requireUser();
  const { count } = await supabase.from("cards").select("id", { count: "exact", head: true }).lte("due", new Date().toISOString());
  return count ?? 0;
}
