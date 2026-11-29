/**
 * Distribui as 15 questões do dia (total, não por tema) entre os assuntos,
 * por incidência na banca × peso da parte × ponto fraco do aluno.
 * Requisito 3 do CLAUDE.md.
 */
export interface TopicForMix {
  id: string;
  /** Fração de questões da banca sobre o tópico (0–1). Sem dado: use 0.02. */
  incidence: number;
  /** Peso da parte do edital (Santos: 1, 2 ou 3). */
  partWeight: number;
  /** % de acerto do aluno no tópico (0–1); null = nunca treinou. */
  accuracy: number | null;
  status: "nao" | "estudando" | "revisar" | "dominado";
}

export const DAILY_TOTAL = 15;

export function topicScore(t: TopicForMix): number {
  // Nunca treinou conta como 50% (incerteza), não como zero.
  const weakness = 1 - (t.accuracy ?? 0.5);
  const statusFactor = t.status === "dominado" ? 0.3 : 1;
  // Piso de 0.15: mesmo indo bem, o tópico ainda aparece de vez em quando.
  return t.incidence * t.partWeight * Math.max(weakness, 0.15) * statusFactor;
}

/**
 * Devolve { topicId: nº de questões }, somando exatamente `total`.
 * Método do maior resto (Hamilton), determinístico.
 */
export function dailyMix(topics: TopicForMix[], total = DAILY_TOTAL): Record<string, number> {
  const scored = topics.map((t) => ({ id: t.id, s: topicScore(t) })).filter((t) => t.s > 0);
  if (scored.length === 0 || total <= 0) return {};
  const sum = scored.reduce((a, t) => a + t.s, 0);
  const raw = scored.map((t) => ({ id: t.id, exact: (t.s / sum) * total }));
  const out: Record<string, number> = {};
  let given = 0;
  for (const r of raw) {
    out[r.id] = Math.floor(r.exact);
    given += out[r.id];
  }
  raw
    .sort((a, b) => (b.exact % 1) - (a.exact % 1) || a.id.localeCompare(b.id))
    .slice(0, total - given)
    .forEach((r) => (out[r.id] += 1));
  for (const k of Object.keys(out)) if (out[k] === 0) delete out[k];
  return out;
}
