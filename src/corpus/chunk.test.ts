import { describe, expect, it } from "vitest";
import { chunkExamText, looksScanned } from "./chunk";

const q = (n: number, size: number) => `${n}. Enunciado ${"x".repeat(size)}\n(A) a\n(B) b\n(C) c\n(D) d\n`;

describe("pedaços da prova", () => {
  it("não corta questão no meio e respeita o tamanho", () => {
    const text = "Capa da prova\n" + Array.from({ length: 30 }, (_, i) => q(i + 1, 400)).join("");
    const chunks = chunkExamText(text, 2000);
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(2000);
    // cada pedaço (menos o 1º, que tem a capa) começa numa questão
    for (const c of chunks.slice(1)) expect(c).toMatch(/^\d{1,3}\. /);
    expect(chunks.join("")).toContain("30. Enunciado");
  });
  it("questão gigante vai sozinha, cortada no limite", () => {
    const chunks = chunkExamText(q(1, 5000), 2000);
    expect(chunks.every((c) => c.length <= 2000)).toBe(true);
  });
  it("detecta PDF escaneado (quase sem texto)", () => {
    expect(looksScanned("  \n ", 12)).toBe(true);
    expect(looksScanned("x".repeat(40000), 16)).toBe(false);
  });
});

import { styleSummary } from "./style";
describe("perfil de estilo da banca", () => {
  it("amostra pequena: não opina", () => {
    expect(styleSummary(["direta", "incorreta"])).toBeNull();
  });
  it("percentuais em ordem, ignorando vazios", () => {
    const s = styleSummary([...Array(12).fill("proposicoes"), ...Array(6).fill("incorreta"), ...Array(2).fill("direta"), null]);
    expect(s).toContain("observada em 20 questões reais");
    expect(s).toMatch(/60% proposições I a IV, 30% assinale a INCORRETA\/EXCETO, 10% pergunta direta/);
  });
});
