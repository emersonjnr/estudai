import { describe, expect, it } from "vitest";
import { pace, pickBlock, weight, type History, type PoolItem, encodeMixed, mixBlock, parseMixed } from "./question-block";

const q = (id: string, partId = "p1", topicId = "t1", priority: PoolItem["priority"] = "media"): PoolItem => ({ id, partId, topicId, priority });
const empty = (): History => ({ last: new Map(), favorites: new Set(), topicAccuracy: new Map() });
const seq = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};

describe("pickBlock", () => {
  const pool = [...Array(30)].map((_, i) => q(`q${i}`, i < 20 ? "p1" : "p2", `t${i % 3}`));

  it("bloco de 10 sem repetir", () => {
    const b = pickBlock(pool, empty(), "mix", null, seq(0.1, 0.5, 0.9));
    expect(b).toHaveLength(10);
    expect(new Set(b).size).toBe(10);
  });

  it("filtra por parte e por assunto", () => {
    expect(pickBlock(pool, empty(), "parte", "p2", seq(0.3)).every((id) => Number(id.slice(1)) >= 20)).toBe(true);
    const t = pickBlock(pool, empty(), "assunto", "t1", seq(0.3));
    expect(t.every((id) => Number(id.slice(1)) % 3 === 1)).toBe(true);
  });

  it("só as que errei e favoritas", () => {
    const h = empty();
    h.last.set("q1", false).set("q2", true);
    h.favorites.add("q5");
    expect(pickBlock(pool, h, "erradas", null)).toEqual(["q1"]);
    expect(pickBlock(pool, h, "favoritas", null)).toEqual(["q5"]);
  });

  it("inédita pesa mais que acertada; prioridade alta pesa mais", () => {
    const h = empty();
    h.last.set("a", true);
    expect(weight(q("b"), h)).toBeGreaterThan(weight(q("a"), h));
    expect(weight(q("c", "p", "t", "alta"), h)).toBeGreaterThan(weight(q("d", "p", "t", "baixa"), h));
  });
});

describe("pace", () => {
  it("média e previsão", () => {
    expect(pace(120, 2, 8)).toEqual({ perQuestion: 60, forecast: 480 });
    expect(pace(30, 0, 10)).toEqual({ perQuestion: null, forecast: null });
  });
});

describe("mixBlock", () => {
  const P = [...Array(20)].map((_, i) => `p${i}`);
  const B = [...Array(20)].map((_, i) => `b${i}`);
  it("60% reais e 40% inéditas, intercaladas, começando por uma real", () => {
    const m = mixBlock(P, B, 10);
    expect(m.filter((x) => x.kind === "provas")).toHaveLength(6);
    expect(m.filter((x) => x.kind === "banco")).toHaveLength(4);
    expect(m[0].kind).toBe("provas");
    expect(m.map((x) => x.kind[0]).join("")).not.toMatch(/ppp|bb/);
  });
  it("completa com o outro lado quando falta", () => {
    expect(mixBlock(P.slice(0, 2), B, 10).filter((x) => x.kind === "banco")).toHaveLength(8);
    expect(mixBlock(P, B.slice(0, 1), 10).filter((x) => x.kind === "provas")).toHaveLength(9);
    expect(mixBlock([], B, 10)).toHaveLength(10);
    expect(mixBlock([], [], 10)).toHaveLength(0);
  });
  it("ida e volta pela URL", () => {
    const id1 = "11111111-1111-1111-1111-111111111111";
    const id2 = "22222222-2222-2222-2222-222222222222";
    const items = [
      { kind: "provas" as const, id: id1 },
      { kind: "banco" as const, id: id2 },
    ];
    expect(parseMixed(encodeMixed(items))).toEqual(items);
    expect(parseMixed("lixo,p123")).toEqual([]);
  });
});
