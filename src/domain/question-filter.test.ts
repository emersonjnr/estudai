import { describe, expect, it } from "vitest";
import { applyFilter, countBy, filterQuery, groupByMateria, parseFilter, pickFiltered, type FilterItem } from "./question-filter";

const items: FilterItem[] = [
  { id: "a", materia: "portugues", assunto: null, banca: "IBAM", ano: 2022, prova: "p1" },
  { id: "b", materia: "portugues", assunto: null, banca: "Cesgranrio", ano: 2021, prova: "p2" },
  { id: "c", materia: "matematica", assunto: null, banca: "IBAM", ano: 2018, prova: "p1" },
  { id: "d", materia: "educacao", assunto: null, banca: null, ano: null, prova: "p3" },
];

describe("parseFilter / filterQuery", () => {
  it("lê listas, ano válido e situação; padrão é todas (provas + inéditas)", () => {
    const f = parseFilter({ materia: ["portugues", "matematica"], banca: "IBAM", ano: "2020", situacao: "erradas" });
    expect(f).toMatchObject({ origem: "todas", materias: ["portugues", "matematica"], bancas: ["IBAM"], anoMin: 2020, situacao: "erradas" });
  });
  it("origem explícita continua valendo", () => {
    expect(parseFilter({ origem: "provas" }).origem).toBe("provas");
    expect(parseFilter({ origem: "xyz" }).origem).toBe("todas");
  });
  it("ignora ano e situação inválidos", () => {
    const f = parseFilter({ ano: "abc", situacao: "qualquer", origem: "ineditas" });
    expect(f).toMatchObject({ origem: "ineditas", anoMin: null, situacao: "todas" });
  });
  it("ida e volta pela URL", () => {
    const f = parseFilter({ materia: ["portugues"], banca: ["IBAM", "Cesgranrio"], ano: "2019", prova: "p1", situacao: "nao_resolvidas" });
    expect(parseFilter(Object.fromEntries(groupParams(filterQuery(f))))).toEqual(f);
  });
});

function groupParams(q: string) {
  const m = new Map<string, string[]>();
  for (const [k, v] of new URLSearchParams(q)) m.set(k, [...(m.get(k) ?? []), v]);
  return m;
}

describe("applyFilter", () => {
  const last = new Map([
    ["a", true],
    ["b", false],
  ]);
  const ids = (f: Parameters<typeof applyFilter>[1]) => applyFilter(items, f, last).map((q) => q.id);
  const base = parseFilter({});
  it("sem filtro devolve tudo", () => expect(ids(base)).toEqual(["a", "b", "c", "d"]));
  it("matéria e banca", () => expect(ids({ ...base, materias: ["portugues"], bancas: ["IBAM"] })).toEqual(["a"]));
  it("ano mínimo descarta sem ano", () => expect(ids({ ...base, anoMin: 2021 })).toEqual(["a", "b"]));
  it("situação", () => {
    expect(ids({ ...base, situacao: "nao_resolvidas" })).toEqual(["c", "d"]);
    expect(ids({ ...base, situacao: "resolvidas" })).toEqual(["a", "b"]);
    expect(ids({ ...base, situacao: "erradas" })).toEqual(["b"]);
  });
  it("prova", () => expect(ids({ ...base, prova: "p1" })).toEqual(["a", "c"]));
});

describe("countBy / pickFiltered", () => {
  it("conta por banca ignorando vazios", () => {
    expect(Object.fromEntries(countBy(items, "banca"))).toEqual({ IBAM: 2, Cesgranrio: 1 });
  });
  it("não resolvidas primeiro, depois erradas, depois acertadas", () => {
    const last = new Map([
      ["a", true],
      ["b", false],
    ]);
    const out = pickFiltered(items, last, 4, () => 0);
    expect(out.slice(0, 2).sort()).toEqual(["c", "d"]);
    expect(out.slice(2)).toEqual(["b", "a"]);
    expect(pickFiltered(items, last, 1)).toHaveLength(1);
  });
});

describe("groupByMateria", () => {
  it("agrupa por matéria e assunto mantendo o resto na ordem", () => {
    const mk = (id: string, materia: string, assunto: string | null) => ({ id, materia, assunto, banca: null, ano: null, prova: null });
    const items = [mk("1", "matematica", "m|b"), mk("2", "portugues", "p|b"), mk("3", "portugues", "p|a"), mk("4", "matematica", null)];
    expect(groupByMateria(["1", "2", "3", "4"], items, ["portugues", "matematica"], ["p|a", "p|b", "m|b"])).toEqual(["3", "2", "1", "4"]);
  });
});
