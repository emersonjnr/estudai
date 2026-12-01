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

/** Questão de um bloco misto: inédita (banco) ou de prova anterior (provas). */
export interface MixedItem {
  kind: "banco" | "provas";
  id: string;
}

/** Parte das questões reais no bloco misto (o resto são inéditas). */
export const PAST_SHARE = 0.6;

/**
 * Junta questões de prova real e inéditas num bloco só: ~60% reais, 40% inéditas; se faltar de um lado, completa com o
 * outro. Intercaladas, começando por uma real (mostra como a banca cobra), sem repetir.
 */
export function mixBlock(past: string[], banco: string[], size = BLOCK_SIZE, share = PAST_SHARE): MixedItem[] {
  let nPast = Math.min(past.length, Math.round(size * share));
  const nBanco = Math.min(banco.length, size - nPast);
  nPast = Math.min(past.length, size - nBanco);
  const p = past.slice(0, nPast).map((id) => ({ kind: "provas" as const, id }));
  const b = banco.slice(0, nBanco).map((id) => ({ kind: "banco" as const, id }));
  // Intercala proporcionalmente: a cada passo entra quem está mais "atrasado" em relação à sua cota.
  const out: MixedItem[] = [];
  let i = 0;
  let j = 0;
  while (i < p.length || j < b.length) {
    const takePast = j >= b.length || (i < p.length && (i + 1) / p.length <= (j + 1) / b.length);
    out.push(takePast ? p[i++] : b[j++]);
  }
  return out;
}

/** Bloco misto na URL: inédita = id; prova anterior = "p" + id. */
export const encodeMixed = (items: MixedItem[]) => items.map((x) => (x.kind === "provas" ? `p${x.id}` : x.id)).join(",");
export function parseMixed(raw: string): MixedItem[] {
  const uuid = /^[0-9a-f-]{36}$/i;
  return raw
    .split(",")
    .map((s) => s.trim())
    .flatMap((s): MixedItem[] =>
      uuid.test(s) ? [{ kind: "banco", id: s }] : s[0] === "p" && uuid.test(s.slice(1)) ? [{ kind: "provas", id: s.slice(1) }] : [],
    )
    .slice(0, 30);
}
