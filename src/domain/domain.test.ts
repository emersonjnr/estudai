import { describe, expect, it } from "vitest";
import { reviewCard, levelFromStability } from "./srs";
import { scoreExam } from "./score";
import { dailyMix, DAILY_TOTAL, type TopicForMix } from "./daily-mix";
import { placeBlock, placeCorrect } from "./answer-position";

const NOW = new Date("2026-11-29T12:00:00Z");

describe("revisão espaçada (FSRS)", () => {
  it("card novo + Acertei agenda para o futuro", async () => {
    const r = await reviewCard(null, "acertei", NOW);
    expect(r.due.getTime()).toBeGreaterThan(NOW.getTime());
    expect(r.repeatToday).toBe(false);
  });

  it("sobrevive ida e volta pelo banco (JSON) — datas reconvertidas", async () => {
    const first = await reviewCard(null, "acertei", NOW);
    const fromDb = JSON.parse(JSON.stringify(first.srs));
    const later = new Date(first.due.getTime() + 86_400_000);
    const second = await reviewCard(fromDb, "acertei", later);
    expect(second.due.getTime()).toBeGreaterThan(later.getTime());
  });

  it("Errei volta logo e repete na sessão; Acertei espaça mais que Quase", async () => {
    const base = (await reviewCard(null, "acertei", NOW)).srs;
    const t = new Date(NOW.getTime() + 5 * 86_400_000);
    const errei = await reviewCard(base, "errei", t);
    const quase = await reviewCard(base, "quase", t);
    const acertei = await reviewCard(base, "acertei", t);
    expect(errei.repeatToday).toBe(true);
    expect(errei.due.getTime()).toBeLessThan(quase.due.getTime());
    expect(quase.due.getTime()).toBeLessThan(acertei.due.getTime());
  });

  it("nível vai de 0 a 5", () => {
    expect(levelFromStability(0)).toBe(0);
    expect(levelFromStability(8)).toBe(3);
    expect(levelFromStability(400)).toBe(5);
  });
});

describe("nota com pesos (Santos 79/2026)", () => {
  const santos = (lp: number, cg: number, ce: number) => [
    { name: "Língua Portuguesa", questions: 5, weight: 1, correct: lp },
    { name: "Conhecimentos Gerais", questions: 10, weight: 2, correct: cg },
    { name: "Conhecimentos Específicos", questions: 25, weight: 3, correct: ce },
  ];

  it("prova inteira certa = 100 pontos", () => {
    const r = scoreExam(santos(5, 10, 25), 50);
    expect(r.maxPoints).toBe(100);
    expect(r.pct).toBe(100);
    expect(r.passed).toBe(true);
  });

  it("acertar muito em LP não compensa Específicos (peso 3)", () => {
    const r = scoreExam(santos(5, 5, 10), 50); // 5 + 10 + 30 = 45
    expect(r.points).toBe(45);
    expect(r.passed).toBe(false);
  });

  it("exatamente 50% passa", () => {
    expect(scoreExam(santos(0, 10, 10), 50).passed).toBe(true); // 0 + 20 + 30 = 50
  });

  it("rejeita acertos acima do nº de questões", () => {
    expect(() => scoreExam(santos(6, 0, 0))).toThrow();
  });
});

describe("15 questões por dia", () => {
  const t = (
    id: string,
    incidence: number,
    partWeight: number,
    accuracy: number | null,
    status: TopicForMix["status"] = "estudando",
  ): TopicForMix => ({ id, incidence, partWeight, accuracy, status });

  it("soma exatamente 15", () => {
    const mix = dailyMix([t("a", 0.1, 3, 0.4), t("b", 0.05, 2, 0.9), t("c", 0.02, 1, null), t("d", 0.08, 3, 0.7)]);
    expect(Object.values(mix).reduce((a, b) => a + b, 0)).toBe(DAILY_TOTAL);
  });

  it("ponto fraco de peso 3 recebe mais que ponto forte de peso 1", () => {
    const mix = dailyMix([t("fraco", 0.1, 3, 0.3), t("forte", 0.1, 1, 0.95)]);
    expect(mix.fraco).toBeGreaterThan(mix.forte ?? 0);
  });

  it("lista vazia não quebra", () => {
    expect(dailyMix([])).toEqual({});
  });
});

describe("posição da resposta certa", () => {
  it("coloca a correta no índice informado", () => {
    const q = placeCorrect("CERTA", ["x", "y", "z"], () => 0.99);
    expect(q.options[q.correctIndex]).toBe("CERTA");
    expect(q.options).toHaveLength(4);
  });

  it("bloco de 15 com 4 alternativas: nenhuma letra passa de 4", () => {
    const items = Array.from({ length: 15 }, (_, i) => ({ correct: `c${i}`, distractors: ["a", "b", "d"] }));
    const block = placeBlock(items);
    const counts = [0, 0, 0, 0];
    block.forEach((q, i) => {
      expect(q.options[q.correctIndex]).toBe(`c${i}`);
      counts[q.correctIndex]++;
    });
    expect(Math.max(...counts)).toBeLessThanOrEqual(4);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(3);
  });

  it("blocos pequenos (3 questões, 5 alternativas) usam todas as letras, inclusive D e E", () => {
    const counts = [0, 0, 0, 0, 0];
    for (let r = 0; r < 400; r++) {
      const items = Array.from({ length: 3 }, (_, i) => ({ correct: `c${i}`, distractors: ["a", "b", "d", "e"] }));
      const block = placeBlock(items);
      expect(new Set(block.map((q) => q.correctIndex)).size).toBe(3); // sem letra repetida no bloco
      block.forEach((q, i) => {
        expect(q.options[q.correctIndex]).toBe(`c${i}`);
        counts[q.correctIndex]++;
      });
    }
    // 1200 questões: cada letra perto de 20% (240); antes D e E ficavam em 0.
    for (const c of counts) expect(c).toBeGreaterThan(160);
  });
});
