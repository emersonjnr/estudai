import { describe, expect, it } from "vitest";
import { canStartMock, checkQuota, monthStartISO } from "./quota";
import { selectMock, type PartSpec, type PoolQuestion } from "./mock-select";

describe("cotas de IA", () => {
  it("Essencial não inclui IA+ (caderno → cards)", () => {
    expect(checkQuota("essencial", "caderno_cards", 0)).toMatchObject({ allowed: false, reason: "nao_incluso" });
    expect(checkQuota("essencial", "ia_basica", 10).allowed).toBe(true);
  });
  it("todos os planos têm 4 redações por mês", () => {
    for (const lvl of ["gratis", "essencial", "essencial_ia"] as const) {
      expect(checkQuota(lvl, "redacao", 3).allowed).toBe(true);
      expect(checkQuota(lvl, "redacao", 4)).toMatchObject({ allowed: false, reason: "esgotada" });
    }
  });
  it("modo leitura não usa IA", () => {
    expect(checkQuota("leitura", "ia_basica", 0).allowed).toBe(false);
  });
  it("mês começa à meia-noite de São Paulo", () => {
    expect(monthStartISO(new Date("2026-12-01T02:00:00Z"))).toBe("2026-11-01T03:00:00.000Z"); // ainda 30/11 em SP
    expect(monthStartISO(new Date("2026-12-01T04:00:00Z"))).toBe("2026-12-01T03:00:00.000Z");
  });
});

describe("regra do simulado", () => {
  it("assinante faz quando quiser", () => {
    expect(canStartMock("essencial", 90, 10).allowed).toBe(true);
  });
  it("grátis: só o simulado final, na última semana", () => {
    expect(canStartMock("gratis", 20, 0).allowed).toBe(false);
    expect(canStartMock("gratis", 5, 0).allowed).toBe(true);
    expect(canStartMock("gratis", 5, 1).allowed).toBe(false);
    expect(canStartMock("gratis", null, 0).allowed).toBe(true);
  });
  it("modo leitura não faz simulado", () => {
    expect(canStartMock("leitura", 1, 0).allowed).toBe(false);
  });
});

describe("montagem do simulado", () => {
  const seq = () => {
    let i = 0;
    return () => (i = (i * 9301 + 49297) % 233280) / 233280;
  };
  const parts: PartSpec[] = [
    { name: "LP", questions: 2, weight: 1, topics: [{ topicId: "t1", title: "Crase", priority: "media" }] },
    {
      name: "CE",
      questions: 3,
      weight: 3,
      topics: [
        { topicId: "t2", title: "Ferreiro", priority: "alta" },
        { topicId: "t3", title: "Kishimoto", priority: "baixa" },
      ],
    },
  ];
  const q = (id: string, topicId: string, seen = false, boardId = "ibam"): PoolQuestion => ({ id, topicId, boardId, seen });

  it("respeita o número de questões por parte e não repete", () => {
    const pool = [q("a", "t1"), q("b", "t1"), q("c", "t1"), q("d", "t2"), q("e", "t2"), q("f", "t3"), q("g", "t3")];
    const { picked, shortfall } = selectMock(parts, pool, "ibam", seq());
    expect(shortfall).toBe(0);
    expect(picked.filter((p) => p.partName === "LP")).toHaveLength(2);
    expect(picked.filter((p) => p.partName === "CE")).toHaveLength(3);
    expect(new Set(picked.map((p) => p.questionId)).size).toBe(5);
    expect(picked.find((p) => p.partName === "CE")?.partWeight).toBe(3);
  });

  it("prefere questões ainda não vistas", () => {
    const pool = [q("visto", "t1", true), q("novo1", "t1"), q("novo2", "t1")];
    const { picked } = selectMock([parts[0]], pool, "ibam", seq());
    expect(picked.map((p) => p.questionId).sort()).toEqual(["novo1", "novo2"]);
  });

  it("banco pequeno: usa o que tem e informa o que faltou", () => {
    const { picked, shortfall } = selectMock(parts, [q("a", "t1")], "ibam", seq());
    expect(picked).toHaveLength(1);
    expect(shortfall).toBe(4);
  });
});
