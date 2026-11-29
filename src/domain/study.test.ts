import { describe, expect, it } from "vitest";
import { accuracyByTopic, addDays, daysBetween, revisionDates, streak, todayISO } from "./study";

describe("datas", () => {
  it("hoje no fuso de São Paulo (23h de SP já é amanhã em UTC)", () => {
    expect(todayISO(new Date("2026-11-30T02:30:00Z"))).toBe("2026-11-29");
  });
  it("soma dias atravessando mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("dias entre datas", () => {
    expect(daysBetween("2026-11-18", "2026-11-29")).toBe(11);
  });
});

describe("sequência de dias", () => {
  it("conta até hoje", () => {
    expect(streak(["2026-11-27", "2026-11-28", "2026-11-29"], "2026-11-29")).toBe(3);
  });
  it("se ainda não estudou hoje, não zera: conta até ontem", () => {
    expect(streak(["2026-11-27", "2026-11-28"], "2026-11-29")).toBe(2);
  });
  it("buraco zera", () => {
    expect(streak(["2026-11-25", "2026-11-27"], "2026-11-29")).toBe(0);
  });
});

describe("revisões e desempenho", () => {
  it("24h, 7 e 30 dias a partir da 1ª sessão", () => {
    expect(revisionDates("2026-11-20")).toEqual({ r1: "2026-11-21", r7: "2026-11-27", r30: "2026-12-20" });
    expect(revisionDates(null)).toBeNull();
  });
  it("acerto por assunto soma as sessões", () => {
    const m = accuracyByTopic([
      { user_topic_id: "a", questions_count: 10, correct_count: 5 },
      { user_topic_id: "a", questions_count: 10, correct_count: 9 },
      { user_topic_id: null, questions_count: 5, correct_count: 5 },
    ]);
    expect(m.get("a")).toEqual({ q: 20, ok: 14, pct: 0.7 });
    expect(m.size).toBe(1);
  });
});
