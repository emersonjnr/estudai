/**
 * Regras do painel: sequência de dias, revisões 24h/7d/30d, contagem regressiva e desempenho por assunto.
 * Datas como 'YYYY-MM-DD' no fuso de São Paulo.
 */
export const TZ = "America/Sao_Paulo";

export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function toUTC(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  return new Date(toUTC(iso) + n * 86_400_000).toISOString().slice(0, 10);
}

export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((toUTC(toISO) - toUTC(fromISO)) / 86_400_000);
}

/** Dias seguidos estudando, contando até hoje (ou até ontem, se hoje ainda não estudou). */
export function streak(studyDays: Iterable<string>, today: string): number {
  const set = new Set(studyDays);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Datas dos carimbos de revisão a partir da 1ª sessão do assunto (protótipo: 24h, 7 dias, 30 dias). */
export function revisionDates(firstSession: string | null): { r1: string; r7: string; r30: string } | null {
  if (!firstSession) return null;
  return { r1: addDays(firstSession, 1), r7: addDays(firstSession, 7), r30: addDays(firstSession, 30) };
}

export interface SessionLite {
  user_topic_id: string | null;
  questions_count: number;
  correct_count: number;
}

/** Acerto por assunto (0–1) ou null se nunca fez questão. */
export function accuracyByTopic(sessions: SessionLite[]): Map<string, { q: number; ok: number; pct: number | null }> {
  const m = new Map<string, { q: number; ok: number; pct: number | null }>();
  for (const s of sessions) {
    if (!s.user_topic_id) continue;
    const cur = m.get(s.user_topic_id) ?? { q: 0, ok: 0, pct: null };
    cur.q += s.questions_count;
    cur.ok += s.correct_count;
    cur.pct = cur.q ? cur.ok / cur.q : null;
    m.set(s.user_topic_id, cur);
  }
  return m;
}

/** Abaixo disso, o assunto ganha o alerta de ponto fraco (protótipo). */
export const WEAK_THRESHOLD = 0.6;
