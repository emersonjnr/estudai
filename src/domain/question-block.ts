/**
 * Monta um bloco de questões para a tela Questões.
 * Modos: mistura do dia (inéditas primeiro, depois as que errou, com mais peso para prioridade alta e assuntos fracos),
 * por parte, por assunto, só as que errei, favoritas.
 */
export type BlockMode = "mix" | "parte" | "assunto" | "erradas" | "favoritas";
export const BLOCK_SIZE = 10;

export interface PoolItem {
  id: string;
  /** Tópico canônico da questão. */
  topicId: string;
  partId: string;
  priority: "alta" | "media" | "baixa" | null;
}

export interface History {
  /** Última resposta de cada questão (true = acertou). */
  last: Map<string, boolean>;
  favorites: Set<string>;
  /** % de acerto por tópico canônico (0–1). */
  topicAccuracy: Map<string, number>;
}

export type Rng = () => number;

const PRIO = { alta: 3, media: 2, baixa: 1 } as const;

/** Peso para sorteio ponderado sem reposição. */
export function weight(q: PoolItem, h: History): number {
  const seen = h.last.has(q.id);
  const wrong = h.last.get(q.id) === false;
  const base = !seen ? 4 : wrong ? 3 : 0.5;
  const weak = 1 + (1 - (h.topicAccuracy.get(q.topicId) ?? 0.5));
  return base * PRIO[q.priority ?? "media"] * weak;
}

export function pickBlock(
  pool: PoolItem[],
  h: History,
  mode: BlockMode,
  filterId: string | null,
  rng: Rng = Math.random,
  size = BLOCK_SIZE,
): string[] {
  let cand = pool;
  if (mode === "parte") cand = pool.filter((q) => q.partId === filterId);
  if (mode === "assunto") cand = pool.filter((q) => q.topicId === filterId);
  if (mode === "erradas") cand = pool.filter((q) => h.last.get(q.id) === false);
  if (mode === "favoritas") cand = pool.filter((q) => h.favorites.has(q.id));

  const items = cand.map((q) => ({ id: q.id, w: weight(q, h) }));
  const out: string[] = [];
  while (out.length < size && items.length) {
    const total = items.reduce((s, i) => s + i.w, 0);
    let r = rng() * total;
    let k = 0;
    for (; k < items.length - 1; k++) {
      r -= items[k].w;
      if (r < 0) break;
    }
    out.push(items[k].id);
    items.splice(k, 1);
  }
  return out;
}

/** Ritmo da sessão: média por questão respondida e previsão para terminar o bloco. */
export function pace(elapsedSec: number, answered: number, remaining: number) {
  if (!answered) return { perQuestion: null, forecast: null };
  const per = elapsedSec / answered;
  return { perQuestion: Math.round(per), forecast: Math.round(per * remaining) };
}
