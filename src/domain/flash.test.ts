import { describe, expect, it } from "vitest";
import { forecast7, introducedToday, isMastered, todayQueue, type FlashCard } from "./flash";

const now = new Date("2026-11-30T15:00:00Z"); // 12h em Brasília
const card = (id: string, stability: number | null, due: string, createdAt = "2026-11-01T00:00:00Z"): FlashCard => ({
  id,
  topicId: "t",
  stability,
  due,
  createdAt,
});

describe("todayQueue", () => {
  const cards = [
    card("v1", 5, "2026-11-29T10:00:00Z"),
    card("v2", 5, "2026-11-30T14:00:00Z"),
    card("futuro", 5, "2026-12-02T10:00:00Z"),
    ...[...Array(30)].map((_, i) => card(`n${i}`, null, "2026-11-01T00:00:00Z", `2026-11-${String(i + 1).padStart(2, "0")}T00:00:00Z`)),
  ];
  it("vencidas entram sempre; novas até o teto, as mais antigas primeiro", () => {
    const q = todayQueue(cards, now, 20, 5);
    expect(q.due).toBe(2);
    expect(q.newToday).toBe(15);
    expect(q.newWaiting).toBe(15);
    expect(q.ids.slice(0, 3)).toEqual(["v1", "v2", "n0"]);
    expect(q.minutes).toBe(Math.ceil((17 * 9) / 60));
  });
  it("sem teto entram todas as novas", () => {
    expect(todayQueue(cards, now, null, 0).newToday).toBe(30);
  });
});

describe("forecast7 e domínio", () => {
  it("atrasados contam hoje; novos não entram", () => {
    const f = forecast7([card("a", 2, "2026-11-20T10:00:00Z"), card("b", 2, "2026-12-02T15:00:00Z"), card("c", null, "2026-11-30T10:00:00Z")], now);
    expect(f[0]).toEqual({ date: "2026-11-30", count: 1 });
    expect(f[2]).toEqual({ date: "2026-12-02", count: 1 });
    expect(f).toHaveLength(7);
  });
  it("dominado = estabilidade de 21 dias ou mais", () => {
    expect(isMastered(card("x", 25, now.toISOString()))).toBe(true);
    expect(isMastered(card("y", 8, now.toISOString()))).toBe(false);
    expect(
      introducedToday(
        new Map([
          ["a", "2026-11-30"],
          ["b", "2026-11-29"],
        ]),
        "2026-11-30",
      ),
    ).toBe(1);
  });
});
