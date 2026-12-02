import { describe, expect, it } from "vitest";
import { examTab, maxActiveExams } from "./exam-tabs";

const TODAY = "2026-11-29";

describe("abas do catálogo", () => {
  it("inscrições abertas", () => expect(examTab("inscricoes_abertas", null, TODAY)).toBe("abertos"));
  it("previsto", () => expect(examTab("previsto", null, TODAY)).toBe("previstos"));
  it("inscrições encerradas com prova no futuro → prova em breve (caso Mongaguá)", () =>
    expect(examTab("inscricoes_encerradas", "2026-12-12", TODAY)).toBe("em_breve"));
  it("prova já passou → concluídos, mesmo se a situação não foi atualizada", () =>
    expect(examTab("inscricoes_encerradas", "2026-10-18", TODAY)).toBe("concluidos"));
  it("trilha geral → sem edital, seja qual for a situação", () => expect(examTab("previsto", null, TODAY, "trilha")).toBe("geral"));
  it("prova realizada → concluídos", () => expect(examTab("prova_realizada", null, TODAY)).toBe("concluidos"));
});

describe("concursos ao mesmo tempo", () => {
  it("só o plano com IA+ (e o período grátis) estuda vários", () => {
    expect(maxActiveExams("essencial")).toBe(1);
    expect(maxActiveExams("essencial_ia")).toBe(3);
    expect(maxActiveExams("gratis")).toBe(3);
  });
});
