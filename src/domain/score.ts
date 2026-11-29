/**
 * Nota da prova objetiva com os pesos do edital.
 * Ex.: Santos 79/2026 — LP 5×1, CG 10×2, CE 25×3 → total 100 pontos; mínimo 50%.
 */
export interface PartResult {
  name: string;
  questions: number;
  weight: number;
  correct: number;
}

export interface ScoreResult {
  points: number;
  maxPoints: number;
  pct: number; // 0–100, 1 casa decimal
  passed: boolean | null; // null se o edital não tem mínimo
  byPart: { name: string; points: number; maxPoints: number; pct: number }[];
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function scoreExam(parts: PartResult[], minPct?: number | null): ScoreResult {
  if (parts.length === 0) throw new Error("A prova precisa de ao menos uma parte.");
  const byPart = parts.map((p) => {
    if (p.correct < 0 || p.correct > p.questions) {
      throw new Error(`Acertos inválidos em "${p.name}": ${p.correct} de ${p.questions}.`);
    }
    const maxPoints = p.questions * p.weight;
    const points = p.correct * p.weight;
    return { name: p.name, points, maxPoints, pct: maxPoints ? round1((points / maxPoints) * 100) : 0 };
  });
  const points = byPart.reduce((s, p) => s + p.points, 0);
  const maxPoints = byPart.reduce((s, p) => s + p.maxPoints, 0);
  const pct = maxPoints ? round1((points / maxPoints) * 100) : 0;
  return {
    points,
    maxPoints,
    pct,
    passed: minPct == null ? null : pct >= minPct,
    byPart,
  };
}
