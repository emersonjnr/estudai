import { describe, expect, it } from "vitest";
import { aliasTopics, buildTrack, priorityByRank, topicKey, type TrackSource } from "./career-track";

const src = (slug: string, parts: TrackSource["parts"], optionsCount = 4): TrackSource => ({ slug, optionsCount, durationMinutes: 180, parts });
const tp = (id: string, priority: "alta" | "media" | "baixa" | null = "media") => ({ id, priority });

const BUCKETS = [
  { name: "Língua Portuguesa", match: /portugu/ },
  { name: "Conhecimentos pedagógicos e legislação", match: /pedag|legisla|gerais/ },
  { name: "Conhecimentos específicos", match: /espec/ },
];

describe("buildTrack", () => {
  const A = src("a", [
    { name: "Língua Portuguesa", questions: 10, topics: [tp("crase"), tp("concordancia", "alta")] },
    { name: "Conhecimentos Pedagógicos e Legislação", questions: 10, topics: [tp("ldb", "alta"), tp("eca"), tp("freire", "baixa")] },
    { name: "Atualidades", questions: 5, topics: [tp("atual")] },
  ]);
  const B = src(
    "b",
    [
      { name: "Língua Portuguesa", questions: 5, topics: [tp("concordancia")] },
      { name: "Conhecimentos Gerais", questions: 10, topics: [tp("ldb", "alta"), tp("bncc", "alta")] },
      { name: "Conhecimentos Específicos", questions: 25, topics: [tp("alfabetizacao", "alta"), tp("eca")] },
    ],
    5,
  );
  const C = src("c", [{ name: "Conhecimentos específicos", questions: 20, topics: [tp("alfabetizacao"), tp("bncc")] }], 5);

  const t = buildTrack([A, B, C], BUCKETS, new Map([["crase", 40]]));

  it("junta as partes equivalentes e faz a média de questões", () => {
    expect(t.parts.map((p) => p.name)).toEqual(BUCKETS.map((b) => b.name));
    expect(t.parts[0].questions).toBe(8); // (10 + 5) / 2 arredondado
    expect(t.parts[2].questions).toBe(23); // (25 + 20) / 2
  });

  it("assunto em partes diferentes fica onde mais aparece; nada se repete", () => {
    const all = t.parts.flatMap((p) => p.topics.map((x) => x.id));
    expect(new Set(all).size).toBe(all.length);
    // bncc: 1x em "gerais" (b), 1x em "específicos" (c) → empate fica na primeira parte da trilha
    expect(t.parts[1].topics.some((x) => x.id === "bncc")).toBe(true);
    // eca: pedagógico em a, específico em b → empate: pedagógico
    expect(t.parts[1].topics.some((x) => x.id === "eca")).toBe(true);
  });

  it("mais editais, prioridade alta e incidência nas provas sobem o assunto", () => {
    const pe = t.parts[1].topics.map((x) => x.id);
    expect(pe[0]).toBe("ldb"); // alta nos dois editais
    expect(pe.indexOf("freire")).toBe(pe.length - 1);
    const lp = t.parts[0].topics.map((x) => x.id);
    expect(lp).toContain("crase");
    expect(t.parts[0].topics[0].priority).toBe("alta");
  });

  it("partes que não casam ficam de fora e são listadas; alternativas pela maioria", () => {
    expect(t.unmatched).toEqual(["a: Atualidades"]);
    expect(t.optionsCount).toBe(5);
    expect(t.durationMinutes).toBe(180);
  });

  it("teto de assuntos por parte corta os menos cobrados", () => {
    const capped = buildTrack([A, B, C], [{ ...BUCKETS[1], max: 2 }]);
    expect(capped.parts[0].topics.map((x) => x.id)).toEqual(["ldb", "bncc"]);
  });
});

describe("priorityByRank", () => {
  it("~1/3 alta, ~2/5 média, resto baixa, sempre ao menos 1 alta", () => {
    const ps = Array.from({ length: 20 }, (_, i) => priorityByRank(i, 20));
    expect(ps.filter((p) => p === "alta").length).toBe(7);
    expect(ps.filter((p) => p === "media").length).toBe(8);
    expect(ps.filter((p) => p === "baixa").length).toBe(5);
    expect(priorityByRank(0, 1)).toBe("alta");
  });
});

describe("aliasTopics / topicKey", () => {
  const T = [
    { id: "eca1", title: "ECA 8.069/90" },
    { id: "eca2", title: "ECA – Lei 8.069/1990 (arts. 4º a 6º)" },
    { id: "cf1", title: "Constituição Federal: arts. 5º, 37 e 205 a 214" },
    { id: "cf2", title: "Constituição Federal de 1988 (art. 37; arts. 205 a 214 e 227)" },
    { id: "b1", title: "BNCC e Currículo Santista" },
    { id: "b2", title: "Base Nacional Comum Curricular – BNCC" },
    { id: "pg", title: "Plano de Carreira e Estatuto do Magistério de Praia Grande – Lei Complementar 845/2020" },
    { id: "cs", title: "Currículo Santista" },
    { id: "m1", title: "Matemática nos anos iniciais" },
    { id: "m2", title: "Matemática nos anos iniciais" },
    { id: "lbi", title: "Lei Brasileira de Inclusão – Lei 13.146/2015 (arts. 27 a 30)" },
    { id: "inc", title: "Inclusão: Leis 12.764/12, 13.146/15, 10.436/02" },
  ];
  const w = new Map([
    ["eca2", 5],
    ["cf1", 3],
    ["b2", 9],
    ["m2", 1],
  ]);
  const a = aliasTopics(T, (id) => w.get(id) ?? 0);

  it("junta o mesmo assunto de editais diferentes no que tem mais conteúdo", () => {
    expect(a.get("eca1")).toBe("eca2");
    expect(a.get("cf2")).toBe("cf1");
    expect(a.get("b1")).toBe("b2"); // BNCC "de Santos" vira a BNCC
    expect(a.get("m1")).toBe("m2");
    expect(a.has("eca2")).toBe(false);
  });

  it("lei de uma cidade só fica de fora; leis diferentes não se juntam", () => {
    expect(a.get("pg")).toBe("");
    expect(a.get("cs")).toBe("");
    expect(a.has("lbi")).toBe(false);
    expect(a.has("inc")).toBe(false);
    expect(topicKey("Lei Brasileira de Inclusão – Lei 13.146/2015")).toBe("lei:13.146");
  });

  it("buildTrack usa os aliases (presença somada, municipal fora)", () => {
    const t = buildTrack(
      [
        src("x", [{ name: "Gerais", questions: 10, topics: [tp("eca1"), tp("pg")] }]),
        src("y", [{ name: "Gerais", questions: 10, topics: [tp("eca2")] }]),
      ],
      [BUCKETS[1]],
      new Map(),
      a,
    );
    expect(t.parts[0].topics.map((x) => x.id)).toEqual(["eca2"]);
  });
});
