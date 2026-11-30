import { describe, expect, it } from "vitest";
import { examStart, splitDuration } from "./countdown";

describe("contagem regressiva", () => {
  it("conta até a meia-noite do dia da prova em Brasília", () => {
    expect(new Date(examStart("2026-12-06")).toISOString()).toBe("2026-12-06T03:00:00.000Z");
  });
  it("quebra em dias, horas, minutos e segundos", () => {
    expect(splitDuration(((5 * 24 + 10) * 3600 + 52 * 60 + 3) * 1000)).toEqual({
      d: 5,
      h: 10,
      m: 52,
      s: 3,
    });
    expect(splitDuration(-5)).toEqual({ d: 0, h: 0, m: 0, s: 0 });
  });
});
