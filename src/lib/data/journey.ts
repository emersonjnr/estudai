import "server-only";
import { getEdital } from "./queries";
import { getFlashDeck } from "./flashcards";
import { buildPlan, weekFromProfile, type PlanPart, type PlanTopic } from "@/domain/plan";
import { todayISO } from "@/domain/study";
import { log } from "@/lib/log";
import { syncAutoCards } from "./auto-cards";
import { essayRules, type EssayRules } from "@/domain/essay";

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
  }));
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
