import { describe, expect, it } from "vitest";
import { canonSubtopic, uniqueByContent } from "./past-topics";

describe("canonSubtopic", () => {
  it("acha o nome da lista sem acento nem caixa", () => {
    expect(canonSubtopic("portugues", "regencia e CRASE")).toBe("Regência e crase");
    expect(canonSubtopic("educacao", "LDB")).toBe("LDB (Lei 9.394/96)");
  });
  it("devolve null quando não está na lista", () => {
    expect(canonSubtopic("portugues", "Astronomia")).toBeNull();
    expect(canonSubtopic("matematica", "")).toBeNull();
  });
  it("aceita texto curto nas áreas sem lista", () => {
    expect(canonSubtopic("saude", "  Cirurgia vascular – aneurismas ")).toBe("Cirurgia vascular – aneurismas");
  });
});

describe("uniqueByContent", () => {
  it("deixa uma questão por conteúdo, a da prova mais recente", () => {
    const r = (id: string, key: string, year: number) => ({ id, content_key: key, source_exams: { year } });
    const out = uniqueByContent([r("a", "k1", 2005), r("b", "k1", 2010), r("c", "k2", 2020), r("d", "k1", 2008)]);
    expect(out.map((x) => x.id).sort()).toEqual(["b", "c"]);
  });
});
