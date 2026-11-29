/**
 * Monta o simulado no formato do edital: para cada parte, N questões aprovadas dos tópicos daquela parte.
 * Preferência: questões ainda não respondidas pelo aluno e da mesma banca; espalha entre os tópicos
 * (mais peso para prioridade alta). Se o banco não tiver o suficiente, devolve o que há e o quanto faltou.
 */
export interface PartSpec {
  name: string;
  questions: number;
  weight: number;
  topics: { topicId: string; title: string; priority: "alta" | "media" | "baixa" | null }[];
}

export interface PoolQuestion {
  id: string;
  topicId: string;
  boardId: string | null;
  seen: boolean;
}

export interface Picked {
  questionId: string;
  partName: string;
  partWeight: number;
  topicTitle: string;
}

export type Rng = () => number;

const PRIO_WEIGHT = { alta: 3, media: 2, baixa: 1 } as const;

function shuffle<T>(a: T[], rng: Rng): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function selectMock(parts: PartSpec[], pool: PoolQuestion[], boardId: string | null, rng: Rng = Math.random) {
  const used = new Set<string>();
  const picked: Picked[] = [];
  let shortfall = 0;

  for (const part of parts) {
    // Fila de candidatos por tópico: não vistas da banca → não vistas de outra banca → já vistas.
    const rank = (q: PoolQuestion) => (q.seen ? 2 : 0) + (boardId && q.boardId !== boardId ? 1 : 0);
    const queues = part.topics
      .map((t) => ({
        t,
        w: PRIO_WEIGHT[t.priority ?? "media"],
        q: shuffle(pool.filter((p) => p.topicId === t.topicId), rng).sort((a, b) => rank(a) - rank(b)),
      }))
      .filter((x) => x.q.length > 0);

    let got = 0;
    // Rodízio ponderado: tópico de prioridade alta entra mais vezes no sorteio.
    while (got < part.questions && queues.some((x) => x.q.length)) {
      const live = queues.filter((x) => x.q.length);
      const total = live.reduce((s, x) => s + x.w, 0);
      let r = rng() * total;
      const chosen = live.find((x) => (r -= x.w) < 0) ?? live[live.length - 1];
      const q = chosen.q.shift()!;
      if (used.has(q.id)) continue;
      used.add(q.id);
      picked.push({ questionId: q.id, partName: part.name, partWeight: part.weight, topicTitle: chosen.t.title });
      got++;
    }
    shortfall += part.questions - got;
  }
  return { picked, shortfall };
}
