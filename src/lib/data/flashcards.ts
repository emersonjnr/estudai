import "server-only";
import { getActiveExam } from "./queries";
import { log } from "@/lib/log";
import { syncAutoCards } from "./auto-cards";
import { createAdminClient } from "@/lib/supabase/server";
import { forecast7, introducedToday, isMastered, isNew, todayQueue, DEFAULT_NEW_CAP, type FlashCard } from "@/domain/flash";
import { todayISO } from "@/domain/study";

/** Tudo do painel de flashcards do edital ativo (só os cards dos assuntos deste edital). */
export async function getFlashDeck() {
  const { supabase, userId, exam } = await getActiveExam();
  const [parts, topics, profile] = await Promise.all([
    supabase.from("user_parts").select("id, name, color, sort").eq("user_exam_id", exam.id).order("sort"),
    supabase
      .from("user_topics")
      .select("id, title, user_part_id, created_at, first_session_on, auto_cards_done, user_parts!inner(user_exam_id)")
      .eq("user_parts.user_exam_id", exam.id)
      .order("created_at"),
    supabase.from("profiles").select("cards_new_cap").eq("user_id", userId).maybeSingle(),
  ]);
  const topicIds = (topics.data ?? []).map((t) => t.id as string);
  // Cards automáticos dos assuntos já estudados (os do plano do dia entram pela Jornada).
  await syncAutoCards(
    supabase,
    createAdminClient(),
    userId,
    (topics.data ?? []).filter((t) => t.first_session_on && !t.auto_cards_done).map((t) => t.id as string),
  );
  const since = new Date(Date.now() - 120 * 86_400_000).toISOString();
  const [cards, reviews] = await Promise.all([
    topicIds.length
      ? supabase.from("cards").select("id, user_topic_id, srs, due, created_at").in("user_topic_id", topicIds)
      : Promise.resolve({ data: [] as { id: string; user_topic_id: string; srs: unknown; due: string; created_at: string }[], error: null }),
    supabase.from("card_reviews").select("card_id, grade, reviewed_at").gte("reviewed_at", since).order("reviewed_at").limit(20000),
  ]);
  for (const [k, r] of Object.entries({ parts, topics, profile, cards, reviews }))
    if (r.error) log.error("db.flash", { user: userId, part: k, code: r.error.code });

  const flash: FlashCard[] = (cards.data ?? []).map((c) => ({
    id: c.id as string,
    topicId: c.user_topic_id as string,
    stability: (c.srs as { stability?: number } | null)?.stability ?? null,
    due: c.due as string,
    createdAt: c.created_at as string,
  }));
  const mine = new Set(flash.map((c) => c.id));
  const now = new Date();
  const today = todayISO(now);

  // Histórico: 1ª revisão por card (para o teto de novos), revisões por dia, erros por card.
  const firstReview = new Map<string, string>();
  const doneByDay = new Map<string, number>();
  const errors = new Map<string, number>();
  for (const r of reviews.data ?? []) {
    const id = r.card_id as string;
    if (!mine.has(id)) continue;
    const day = todayISO(new Date(r.reviewed_at as string));
    if (!firstReview.has(id)) firstReview.set(id, day);
    doneByDay.set(day, (doneByDay.get(day) ?? 0) + 1);
    if (r.grade === "errei") errors.set(id, (errors.get(id) ?? 0) + 1);
  }
  const capRaw = profile.data ? (profile.data.cards_new_cap as number | null) : DEFAULT_NEW_CAP;
  const queue = todayQueue(flash, now, capRaw, introducedToday(firstReview, today));

  const topicPart = new Map((topics.data ?? []).map((t) => [t.id as string, t.user_part_id as string]));
  const byPart = (parts.data ?? []).map((p) => {
    const list = flash.filter((c) => topicPart.get(c.topicId) === p.id);
    const inQueue = new Set(queue.ids);
    return {
      id: p.id as string,
      name: p.name as string,
      color: p.color as string,
      sort: p.sort as number,
      total: list.length,
      fresh: list.filter(isNew).length,
      mastered: list.filter(isMastered).length,
      today: list.filter((c) => inQueue.has(c.id)).length,
      topics: (topics.data ?? [])
        .filter((t) => t.user_part_id === p.id)
        .map((t) => ({ id: t.id as string, title: t.title as string, count: list.filter((c) => c.topicId === t.id).length }))
        .filter((t) => t.count > 0),
    };
  });

  // Sequência: dias seguidos com pelo menos uma revisão (até ontem conta se hoje ainda não revisou).
  let streak = 0;
  for (let d = new Date(now); ; d = new Date(d.getTime() - 86_400_000)) {
    const iso = todayISO(d);
    if (doneByDay.has(iso)) streak++;
    else if (iso !== today) break;
    if (streak > 400) break;
  }

  const hard = [...errors].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
  return {
    exam,
    cap: capRaw,
    queue,
    forecast: forecast7(flash, now),
    byPart,
    total: flash.length,
    doneByDay,
    dueByDay: forecastMonth(flash),
    streak,
    hard,
    today,
  };
}

/** Revisões previstas por dia (cards já revisados), para o calendário. */
function forecastMonth(cards: FlashCard[]) {
  const m = new Map<string, number>();
  for (const c of cards) {
    if (isNew(c)) continue;
    const d = todayISO(new Date(c.due));
    m.set(d, (m.get(d) ?? 0) + 1);
  }
  return m;
}
