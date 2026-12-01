import { describe, expect, it } from "vitest";
import { essayRules, estimateLines, finalScore, wordCount } from "./essay";

const BB = {
  tipo: "dissertativo-argumentativo",
  minimo: 70,
  pontos: 100,
  criterios: ["adequação ao tema proposto", "adequação ao tipo de texto solicitado", "coesão", "argumentos", "norma-padrão"],
  nota_zero: "fugir ao tema",
};
const SEDUC = {
  tipo: "discursiva",
  minimo: "nota acima de zero em cada questão",
  pontos: 20,
  questoes: 2,
  linhas_por_questao: 20,
  criterios: { pertinencia_ao_tema: 2, dominio_do_conteudo: 4, fundamentacao_metodologica: 2, organizacao_coesao: 1, norma_padrao: 1 },
};
const SANTOS = { linhas: [20, 25], criterios: { conteudo: 20, estrutura: 20, linguagem: 60 }, nota_minima: 50, desconto_por_erro: 2 };

describe("essayRules", () => {
  it("BB/Cesgranrio: 5 critérios de 20, mínimo 70, linhas de referência", () => {
    const r = essayRules(BB)!;
    expect(r.kind).toBe("dissertativo-argumentativo");
    expect(r.criteria).toHaveLength(5);
    expect(r.criteria[0]).toEqual({ name: "Adequação ao tema proposto", max: 20 });
    expect(r.maxScore).toBe(100);
    expect(r.minScore).toBe(70);
    expect(r.linesAssumed).toBe(true);
    expect(r.zeroRules).toBe("fugir ao tema");
  });
  it("Seduc/FGV: discursiva de 10 pontos por questão, 20 linhas, 2 questões", () => {
    const r = essayRules(SEDUC)!;
    expect(r.kind).toBe("discursiva");
    expect(r.maxScore).toBe(10);
    expect(r.lines[1]).toBe(20);
    expect(r.questions).toBe(2);
    expect(r.criteria.map((c) => c.name)).toContain("Domínio do conteúdo");
    expect(r.minNote).toMatch(/acima de zero/);
  });
  it("Santos: critérios com peso e linhas do edital", () => {
    const r = essayRules(SANTOS)!;
    expect(r.maxScore).toBe(100);
    expect(r.minScore).toBe(50);
    expect(r.lines).toEqual([20, 25]);
    expect(r.linesAssumed).toBe(false);
  });
  it("sem redação: null", () => {
    expect(essayRules(null)).toBeNull();
  });
});

describe("linhas, palavras e nota", () => {
  it("cada parágrafo começa linha nova", () => {
    expect(estimateLines("a".repeat(68))).toBe(1);
    expect(estimateLines("a".repeat(69))).toBe(2);
    expect(estimateLines(`${"a".repeat(10)}\n\n${"b".repeat(10)}`)).toBe(2);
    expect(wordCount("  uma  frase curta ")).toBe(3);
  });
  it("limita cada critério ao máximo e zera quando há motivo", () => {
    const r = essayRules(BB)!;
    const given = r.criteria.map((c) => ({ name: c.name, score: 25 }));
    expect(finalScore(r, given, false).score).toBe(100);
    expect(finalScore(r, given, true).score).toBe(0);
    expect(finalScore(r, [{ name: "outro", score: 10 }], false).parts[0].score).toBe(10);
  });
});
