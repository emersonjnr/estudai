/**
 * Trilha geral por carreira: um "edital modelo" montado a partir dos editais reais da carreira (e da incidência nas provas
 * antigas), para estudar sem estar preso a um concurso aberto. Puro e testado; quem grava é scripts/trilhas/montar.mts.
 *
 * Cada parte da trilha junta as partes dos editais que casam com ela (ex.: "Língua Portuguesa"). Um assunto ganha pontos
 * por aparecer em mais editais, pela prioridade que os editais deram e por quantas questões de provas antigas caem nele.
 */
export type Priority = "alta" | "media" | "baixa";

export interface TrackSource {
  slug: string;
  optionsCount: number;
  durationMinutes: number | null;
  parts: { name: string; questions: number; topics: { id: string; priority: Priority | null }[] }[];
}

export interface TrackBucket {
  name: string;
  /** Casa com o nome da parte no edital (sem acento, minúsculas). */
  match: RegExp;
  /** Teto de assuntos na parte (os menos cobrados saem). */
  max?: number;
}

export interface TrackPart {
  name: string;
  questions: number;
  topics: { id: string; priority: Priority; score: number }[];
}

export interface Track {
  parts: TrackPart[];
  optionsCount: number;
  durationMinutes: number | null;
  /** Partes dos editais que não entraram em nenhuma parte da trilha (para conferir). */
  unmatched: string[];
}

const PRI: Record<Priority, number> = { alta: 3, media: 2, baixa: 1 };
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const mode = (xs: number[]) => {
  const c = new Map<number, number>();
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0];
};
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** Prioridade pela posição: ~1/3 alta, ~2/5 média, o resto baixa (pelo menos 1 alta). */
export function priorityByRank(i: number, n: number): Priority {
  if (i < Math.max(1, Math.round(n * 0.35))) return "alta";
  if (i < Math.round(n * 0.75)) return "media";
  return "baixa";
}

/**
 * `alias`: assunto → assunto que o representa na trilha (o mesmo assunto cadastrado em editais diferentes vira um só);
 * alias "" = fica de fora (ex.: lei de uma cidade só).
 */
export function buildTrack(
  sources: TrackSource[],
  buckets: TrackBucket[],
  incidence: Map<string, number> = new Map(),
  alias: Map<string, string> = new Map(),
): Track {
  const unmatched: string[] = [];
  // topic → por parte da trilha: em quantos editais, soma das prioridades
  const stats = new Map<string, { bucket: Map<number, number>; editais: Set<string>; pri: number[] }>();
  const questions = buckets.map(() => [] as number[]);

  for (const s of sources) {
    for (const p of s.parts) {
      const b = buckets.findIndex((x) => x.match.test(fold(p.name)));
      if (b < 0) {
        unmatched.push(`${s.slug}: ${p.name}`);
        continue;
      }
      questions[b].push(p.questions);
      for (const t0 of p.topics) {
        const id = alias.get(t0.id) ?? t0.id;
        if (!id) continue;
        const t = { ...t0, id };
        const st = stats.get(t.id) ?? { bucket: new Map<number, number>(), editais: new Set<string>(), pri: [] as number[] };
        st.bucket.set(b, (st.bucket.get(b) ?? 0) + 1);
        st.editais.add(s.slug);
        // (um edital com o assunto repetido em duas partes conta uma vez na presença)
        st.pri.push(PRI[t.priority ?? "media"]);
        stats.set(t.id, st);
      }
    }
  }

  const maxInc = Math.max(1, ...incidence.values());
  const perBucket = buckets.map(() => [] as { id: string; score: number }[]);
  for (const [id, st] of stats) {
    // Assunto que aparece em partes diferentes fica na parte onde mais aparece.
    const b = [...st.bucket].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0];
    const avgPri = st.pri.reduce((a, x) => a + x, 0) / st.pri.length; // 1..3
    const presence = st.editais.size / sources.length; // 0..1
    const inc = Math.sqrt((incidence.get(id) ?? 0) / maxInc); // 0..1
    perBucket[b].push({ id, score: Math.round((avgPri + 2 * presence + 1.5 * inc) * 1000) / 1000 });
  }

  const parts: TrackPart[] = buckets
    .map((bk, b) => {
      const list = perBucket[b].sort((x, y) => y.score - x.score || x.id.localeCompare(y.id)).slice(0, bk.max ?? Infinity);
      const q = questions[b].length ? Math.round(questions[b].reduce((a, x) => a + x, 0) / questions[b].length) : 0;
      return { name: bk.name, questions: q, topics: list.map((t, i) => ({ ...t, priority: priorityByRank(i, list.length) })) };
    })
    .filter((p) => p.topics.length > 0);

  return {
    parts,
    optionsCount: mode(sources.map((s) => s.optionsCount)) ?? 4,
    durationMinutes: median(sources.map((s) => s.durationMinutes).filter((x): x is number => x != null)),
    unmatched,
  };
}

const MUNICIPAL = /\b(santos|santista|praia grande|sao vicente|vicentin[oa]|guaruja|cubatao|itanhaem|mongagua|peruibe|bertioga)\b/;

/** Chave de "mesmo assunto": a lei principal (pelo número), CF, BNCC, ou o título igual. "" = municipal (fica de fora). */
export function topicKey(title: string): string {
  const t = fold(title);
  if (/\bbncc\b|base nacional comum curricular/.test(t)) return "bncc";
  if (/^constituicao federal/.test(t)) return "cf";
  if (/^eca\b|estatuto da crianca e do adolescente/.test(t)) return "lei:8.069";
  if (/^ldb\b|diretrizes e bases da educacao/.test(t)) return "lei:9.394";
  if (MUNICIPAL.test(t)) return "";
  const law = t.match(/^[^:(]*?\b(?:lei|lc|lei complementar)\s*(?:n[oº.]*\s*)?(\d{1,2}\.\d{3})/);
  if (law) return `lei:${law[1]}`;
  return t.replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Agrupa assuntos equivalentes: para cada chave, fica o assunto com mais conteúdo pronto (`weight`); os outros apontam
 * para ele. Assunto municipal aponta para "" (fora da trilha).
 */
export function aliasTopics(topics: { id: string; title: string }[], weight: (id: string) => number): Map<string, string> {
  const byKey = new Map<string, string[]>();
  const out = new Map<string, string>();
  for (const t of topics) {
    const k = topicKey(t.title);
    if (!k) {
      out.set(t.id, "");
      continue;
    }
    byKey.set(k, [...(byKey.get(k) ?? []), t.id]);
  }
  for (const ids of byKey.values()) {
    const best = [...ids].sort((a, b) => weight(b) - weight(a) || a.localeCompare(b))[0];
    for (const id of ids) if (id !== best) out.set(id, best);
  }
  return out;
}
