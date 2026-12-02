import "server-only";
import { getEdital } from "./queries";
import { getFlashDeck } from "./flashcards";
import { buildPlan, weekFromProfile, type PlanPart, type PlanTopic } from "@/domain/plan";
import { todayISO } from "@/domain/study";
import { log } from "@/lib/log";
import { syncAutoCards } from "./auto-cards";
import { essayRules, type EssayRules } from "@/domain/essay";
import { requiresMap } from "@/domain/base-courses";

import { createAdminClient } from "@/lib/supabase/server";

/** Tempo da redação semanal no plano: ~1 h para redação, ~30 min para uma discursiva. */
const essayMinutesOf = (r: EssayRules | null) => (r ? (r.kind === "discursiva" ? 30 : 60) : null);

/** Tudo o que a Jornada precisa: o plano calculado agora e o histórico para os dias que já passaram. */
export async function getJourney() {
  // A fila de flashcards (com teto de novos) é a mesma da tela de Flashcards.
  const [ed, deck] = await Promise.all([getEdital(), getFlashDeck()]);
  const { supabase, userId, exam, parts, topics, sessions } = ed;
  const [{ data: profile, error }, { data: catalog }] = await Promise.all([
    supabase.from("profiles").select("display_name, hours_per_day, study_weekdays, week_minutes, plan_order").eq("user_id", userId).maybeSingle(),
    exam.exam_id ? supabase.from("exams").select("duration_minutes, essay").eq("id", exam.exam_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (error) log.error("db.journey_profile", { user: userId, code: error.code });

  const week =
    (profile?.week_minutes as number[] | null)?.length === 7
      ? (profile!.week_minutes as number[])
      : weekFromProfile((profile?.hours_per_day as number | null) ?? null, (profile?.study_weekdays as number[] | null) ?? null);
  const today = todayISO();
  const planParts: PlanPart[] = parts.map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    points: Math.max(1, (p.questions_count ?? 1) * Number(p.weight ?? 1)),
    base: !!p.is_base,
  }));
  // Pré-requisitos: cada assunto do edital aponta para as lições dos cursos base que ele pede.
  const catalogIds = [...new Set(topics.map((t) => t.topic_id).filter(Boolean))] as string[];
  const { data: cat } = catalogIds.length
    ? await supabase.from("topics").select("id, slug, past_area, past_subtopics").in("id", catalogIds)
    : { data: [] };
  const catOf = new Map((cat ?? []).map((c) => [c.id as string, c]));
  const baseParts = new Set(parts.filter((p) => p.is_base).map((p) => p.id));
  const requires = requiresMap(
    topics.map((t) => {
      const c = t.topic_id ? catOf.get(t.topic_id) : undefined;
      return {
        id: t.id,
        isBase: baseParts.has(t.user_part_id),
        slug: (c?.slug as string | undefined) ?? null,
        area: (c?.past_area as string | null | undefined) ?? null,
        subtopics: (c?.past_subtopics as string[] | null | undefined) ?? null,
        sort: t.sort ?? 0,
      };
    }),
  );
  const sortOf = new Map(parts.map((p) => [p.id, p.sort]));
  const planTopics: PlanTopic[] = [...topics]
    .sort((a, b) => (sortOf.get(a.user_part_id) ?? 0) - (sortOf.get(b.user_part_id) ?? 0))
    .map((t) => ({
      id: t.id,
      partId: t.user_part_id,
      title: t.title,
      priority: t.priority,
      firstSession: t.first_session_on,
      rev: { rev_24h: t.rev_24h, rev_7d: t.rev_7d, rev_30d: t.rev_30d },
      requires: requires.get(t.id),
    }));
  const plan = buildPlan({
    today,
    examDate: exam.exam_date,
    weekMinutes: week,
    parts: planParts,
    topics: planTopics,
    dueCards: deck.queue.ids.length,
    mockMinutes: (catalog?.duration_minutes as number | null) ?? 120,
    essayMinutes: essayMinutesOf(essayRules(catalog?.essay as Record<string, unknown> | null)),
    order: profile?.plan_order === "minha" ? "minha" : "peso",
  });
  // Cards automáticos dos assuntos que o plano de hoje traz (aparecem nos Flashcards a partir de agora).
  const todayTopics = (plan.days.find((d) => d.date === today)?.activities ?? [])
    .filter((a) => a.kind === "estudo" && a.topicId)
    .map((a) => a.topicId!);
  await syncAutoCards(supabase, createAdminClient(), userId, todayTopics);
  return { ...ed, profile, week, today, plan, planParts, planTopics, sessions, cardsToday: deck.queue.ids.length };
}
