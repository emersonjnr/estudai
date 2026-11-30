/**
 * Painel de flashcards: fila do dia com teto de cards novos, previsão dos próximos dias e domínio.
 * Card novo = nunca revisado (srs null). As vencidas entram sempre; o teto só segura as inéditas.
 */
import { levelFromStability } from "./srs";
import { addDays, todayISO } from "./study";

export interface FlashCard {
  id: string;
  topicId: string;
  /** null = novo (nunca revisado). */
  stability: number | null;
  due: string;
  createdAt: string;
}

export const NEW_CAP_OPTIONS = [10, 20, 50, 100] as const;
export const DEFAULT_NEW_CAP = 20;
/** Segundos médios por card (pergunta + resposta). */
export const SECONDS_PER_CARD = 9;
/** Nível a partir do qual o card conta como dominado (estabilidade ≥ 21 dias). */
export const MASTERED_LEVEL = 4;

export const isNew = (c: FlashCard) => c.stability == null;
export const isMastered = (c: FlashCard) => c.stability != null && levelFromStability(c.stability) >= MASTERED_LEVEL;

export function todayQueue(cards: FlashCard[], now: Date, cap: number | null, introducedToday: number) {
  const t = now.getTime();
  const due = cards.filter((c) => !isNew(c) && new Date(c.due).getTime() <= t);
  const fresh = cards.filter(isNew).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const room = cap == null ? fresh.length : Math.max(0, cap - introducedToday);
  const newToday = fresh.slice(0, room);
  const ids = [...due.map((c) => c.id), ...newToday.map((c) => c.id)];
  return {
    ids,
    due: due.length,
    newToday: newToday.length,
    newWaiting: fresh.length - newToday.length,
    minutes: Math.ceil((ids.length * SECONDS_PER_CARD) / 60),
  };
}

/** Quantos cards já revisados vencem em cada um dos próximos 7 dias (o dia 0 inclui os atrasados). */
export function forecast7(cards: FlashCard[], now: Date): { date: string; count: number }[] {
  const today = todayISO(now);
  const days = [...Array(7)].map((_, i) => ({ date: addDays(today, i), count: 0 }));
  for (const c of cards) {
    if (isNew(c)) continue;
    const d = todayISO(new Date(c.due));
    const idx = d <= today ? 0 : days.findIndex((x) => x.date === d);
    if (idx >= 0) days[idx].count++;
  }
  return days;
}

/** Cards novos que viraram "revisados" hoje: a 1ª revisão foi hoje. */
export function introducedToday(firstReviewByCard: Map<string, string>, today: string): number {
  let n = 0;
  for (const d of firstReviewByCard.values()) if (d === today) n++;
  return n;
}
