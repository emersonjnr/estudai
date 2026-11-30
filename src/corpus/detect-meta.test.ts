import { describe, expect, it } from "vitest";
import { detectMeta, detectOrg, detectYear } from "./detect-meta";

const BOARDS = ["ibam", "fgv", "vunesp", "cesgranrio", "a-definir"];

describe("detectMeta", () => {
  it("edital de prefeitura do IBAM", () => {
    const t = `PREFEITURA DA ESTÂNCIA BALNEÁRIA DE PRAIA GRANDE
ESTADO DE SÃO PAULO
EDITAL DE CONCURSO PÚBLICO Nº 003/2026
A Prefeitura torna pública a abertura de concurso, sob responsabilidade do IBAM – Instituto Brasileiro de Administração Municipal.
DAS INSCRIÇÕES ... requisitos do cargo ... CONTEÚDO PROGRAMÁTICO ... edital ... IBAM`;
    const m = detectMeta(t, BOARDS);
    expect(m).toMatchObject({ kind: "edital", boardSlug: "ibam", orgLabel: "Prefeitura de Praia Grande", year: 2026 });
    expect(m.title).toBe("Prefeitura de Praia Grande – Edital 003/2026");
    expect(m.sure.board).toBe(true);
  });

  it("caderno de prova da Cesgranrio do Banco do Brasil", () => {
    const q = (n: number) => `${n}\nAssinale a alternativa correta.\n(A) um\n(B) dois\n(C) três\n(D) quatro\n(E) cinco\n`;
    const t = `BANCO DO BRASIL\nCADERNO DE QUESTÕES\nESCRITURÁRIO - AGENTE COMERCIAL\nFundação Cesgranrio 2023\n${[1, 2, 3, 4, 5].map(q).join("")}CESGRANRIO`;
    const m = detectMeta(t, BOARDS);
    expect(m).toMatchObject({ kind: "prova", boardSlug: "cesgranrio", orgLabel: "Banco do Brasil", year: 2023 });
    expect(m.title).toMatch(/^Banco do Brasil – Prova 2023 – Escriturário/);
  });

  it("gabarito", () => {
    expect(detectMeta("GABARITO PRELIMINAR\nVUNESP\n1-A 2-B 3-C\nVunesp 2025", BOARDS)).toMatchObject({
      kind: "gabarito",
      boardSlug: "vunesp",
      year: 2025,
    });
  });

  it("sem banca conhecida não inventa", () => {
    expect(detectMeta("Concurso qualquer 2024 edital", BOARDS).boardSlug).toBeNull();
  });
});

describe("pedaços", () => {
  it("órgão e ano", () => {
    expect(detectOrg("PREFEITURA MUNICIPAL DE SÃO VICENTE - SP")).toBe("Prefeitura de São Vicente");
    expect(detectOrg("Secretaria da Educação do Estado de São Paulo")).toBe("SEDUC-SP");
    expect(detectYear("EDITAL Nº 79/2026")).toEqual({ year: 2026, edital: "079/2026" });
  });
});

describe("casos reais", () => {
  it("prefeitura do município e edital sem Nº", () => {
    expect(detectOrg("PREFEITURA DO MUNICÍPIO DE SANTANA DE PARNAÍBA\nEstado de São Paulo")).toBe("Prefeitura de Santana de Parnaíba");
    expect(detectYear("EDITAL 83/2026 – SEPLA-RH")).toEqual({ year: 2026, edital: "083/2026" });
  });
});
