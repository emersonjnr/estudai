import { describe, expect, it } from "vitest";
import { buildPlan, fmtMinutes, phases, weekFromProfile, type PlanInput, type PlanTopic } from "./plan";

const topic = (id: string, partId: string, extra: Partial<PlanTopic> = {}): PlanTopic => ({
  id,
  partId,
  title: `Assunto ${id}`,
  priority: "media",
  firstSession: null,
  rev: { rev_24h: false, rev_7d: false, rev_30d: false },
  ...extra,
});

const base = (over: Partial<PlanInput> = {}): PlanInput => ({
  today: "2026-11-30", // segunda
  examDate: "2027-01-31",
  weekMinutes: [0, 120, 120, 120, 120, 120, 120],
  parts: [
    { id: "lp", name: "Português", color: "blue", points: 10 },
    { id: "esp", name: "Específicos", color: "green", points: 60 },
  ],
  topics: [topic("lp1", "lp"), topic("lp2", "lp"), topic("e1", "esp"), topic("e2", "esp"), topic("e3", "esp")],
  dueCards: 0,
  mockMinutes: 180,
  ...over,
});

describe("buildPlan", () => {
  it("na ordem do aluno: termina a primeira parte antes da próxima", () => {
    const p = buildPlan(
      base({
        order: "minha",
        parts: [
          { id: "esp", name: "Específicos", color: "green", points: 60 },
          { id: "lp", name: "Português", color: "blue", points: 10 },
        ],
      }),
    );
    const seq = p.days.flatMap((d) => d.activities.filter((a) => a.kind === "estudo").map((a) => a.partId));
    expect(seq).toEqual(["esp", "esp", "esp", "lp", "lp"]);
  });

  it("assunto de prioridade alta num dia de 1h não passa de 1h", () => {
    const p = buildPlan(base({ weekMinutes: [0, 60, 60, 60, 60, 60, 60], topics: [topic("lp1", "lp", { priority: "alta" })] }));
    expect(p.days[0].activities[0].minutes).toBe(60);
    expect(p.days.every((d) => d.minutes <= d.capacity || d.activities.some((a) => a.kind === "simulado"))).toBe(true);
  });

  it("planeja até a véspera da prova e respeita os dias sem estudo", () => {
    const p = buildPlan(base());
    expect(p.days[0].date).toBe("2026-11-30");
    expect(p.days.at(-1)!.date).toBe("2027-01-30");
    const sunday = p.days.find((d) => d.date === "2026-12-06")!;
    expect(sunday.activities).toHaveLength(0);
    expect(p.included).toBe(5);
    expect(p.leftOut).toHaveLength(0);
  });

  it("a parte que vale mais recebe mais assuntos primeiro, sempre na ordem do edital", () => {
    const p = buildPlan(base());
    const order = p.days.flatMap((d) => d.activities.filter((a) => a.kind === "estudo").map((a) => a.topicId));
    expect(order.indexOf("e1")).toBeLessThan(order.indexOf("e2"));
    expect(order.indexOf("lp1")).toBeLessThan(order.indexOf("lp2"));
    expect(order[0]).toBe("lp1"); // empate inicial (0 pontos dados) → primeira parte
    expect(order.slice(1, 3)).toEqual(["e1", "e2"]);
  });

  it("revisões vencidas entram primeiro, hoje", () => {
    const p = buildPlan(
      base({ topics: [topic("lp1", "lp", { firstSession: "2026-10-01", rev: { rev_24h: true, rev_7d: false, rev_30d: false } })] }),
    );
    const today = p.days[0].activities;
    expect(today[0]).toMatchObject({ kind: "revisao", rev: "rev_7d", topicId: "lp1" });
    expect(today[1]).toMatchObject({ kind: "revisao", rev: "rev_30d" });
  });

  it("assunto estudado no plano ganha revisão no dia seguinte", () => {
    const p = buildPlan(base({ topics: [topic("lp1", "lp")] }));
    expect(p.days[0].activities[0]).toMatchObject({ kind: "estudo", topicId: "lp1" });
    expect(p.days[1].activities[0]).toMatchObject({ kind: "revisao", rev: "rev_24h", topicId: "lp1" });
  });

  it("sem tempo suficiente, fica de fora o final de cada parte", () => {
    const many = [...Array(20)].map((_, i) => topic(`e${i}`, "esp"));
    const p = buildPlan(base({ examDate: "2026-12-03", topics: [topic("lp1", "lp"), ...many] }));
    expect(p.included).toBeLessThan(21);
    expect(p.leftOut.at(-1)!.id).toBe("e19");
    expect(p.leftOut.some((t) => t.id === "e0")).toBe(false);
  });

  it("sem data de prova, o plano cresce até caber o edital inteiro e diz quando termina", () => {
    const many = [...Array(60)].map((_, i) => topic(`e${i}`, "esp"));
    const p = buildPlan(base({ examDate: null, weekMinutes: [0, 90, 90, 90, 0, 0, 0], topics: many }));
    expect(p.leftOut).toHaveLength(0);
    expect(p.included).toBe(60);
    expect(p.days.length).toBeGreaterThan(56);
    expect(p.endsBy! > "2027-03-01").toBe(true);
    expect(p.reta).toBeNull();
  });

  it("sem data e com edital curto, continua nas 8 semanas", () => {
    const p = buildPlan(base({ examDate: null }));
    expect(p.days).toHaveLength(56);
    expect(p.endsBy).toBe(p.days.filter((d) => d.activities.some((a) => a.kind === "estudo")).at(-1)!.date);
  });

  it("reta final tem simulado semanal no dia com mais tempo", () => {
    const p = buildPlan(base({ weekMinutes: [0, 60, 60, 60, 60, 60, 240] }));
    const mocks = p.days.filter((d) => d.activities.some((a) => a.kind === "simulado"));
    expect(mocks.length).toBeGreaterThanOrEqual(2);
    for (const d of mocks) expect(new Date(`${d.date}T12:00:00Z`).getUTCDay()).toBe(6);
    expect(p.reta).toEqual({ start: "2027-01-11", end: "2027-01-30" }); // 62 dias → um terço = 20
  });

  it("cards vencidos entram só hoje", () => {
    const p = buildPlan(base({ dueCards: 40 }));
    expect(p.days[0].activities.some((a) => a.kind === "flashcards" && a.minutes === 6)).toBe(true);
    expect(p.days[1].activities.some((a) => a.kind === "flashcards")).toBe(false);
  });

  it("sem data de prova planeja 8 semanas e não tem reta final", () => {
    const p = buildPlan(base({ examDate: null }));
    expect(p.days).toHaveLength(56);
    expect(p.reta).toBeNull();
  });
});

describe("apoio", () => {
  it("fases: reta final de até 21 dias, ou um terço do tempo", () => {
    expect(phases("2026-11-30", "2026-12-09").reta).toEqual({ start: "2026-12-06", end: "2026-12-08" });
    expect(phases("2026-11-30", null)).toEqual({ base: null, reta: null });
  });
  it("perfil antigo vira minutos por dia", () => {
    expect(weekFromProfile(1.5, [1, 2])).toEqual([0, 90, 90, 0, 0, 0, 0]);
    expect(weekFromProfile(null, null)).toEqual([0, 120, 120, 120, 120, 120, 120]);
  });
  it("formata minutos", () => {
    expect(fmtMinutes(125)).toBe("2h05min");
    expect(fmtMinutes(45)).toBe("45min");
    expect(fmtMinutes(180)).toBe("3h");
  });
});

describe("redação no plano", () => {
  it("uma por semana, no dia com mais tempo, fora do dia do simulado", () => {
    const p = buildPlan(base({ essayMinutes: 60, weekMinutes: [0, 60, 60, 60, 60, 60, 240] }));
    const essays = p.days.filter((d) => d.activities.some((a) => a.kind === "redacao"));
    expect(essays.length).toBeGreaterThanOrEqual(8);
    const mocks = new Set(p.days.filter((d) => d.activities.some((a) => a.kind === "simulado")).map((d) => d.date));
    for (const d of essays) expect(mocks.has(d.date)).toBe(false);
    // antes da reta final (sem simulado na semana), vai para o sábado (240 min)
    expect(new Date(`${essays[0].date}T12:00:00Z`).getUTCDay()).toBe(6);
  });
  it("com menos de 8 h por semana, redação a cada 2 semanas", () => {
    const p = buildPlan(base({ essayMinutes: 60, examDate: "2027-02-28", weekMinutes: [0, 60, 60, 60, 60, 60, 0] }));
    const essays = p.days.filter((d) => d.activities.some((a) => a.kind === "redacao")).map((d) => d.date);
    expect(essays.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < essays.length; i++) expect(Date.parse(essays[i]) - Date.parse(essays[i - 1])).toBeGreaterThanOrEqual(10 * 864e5);
  });
  it("sem redação no edital, nada de redação no plano", () => {
    expect(buildPlan(base()).days.some((d) => d.activities.some((a) => a.kind === "redacao"))).toBe(false);
  });
});

describe("cursos base no plano", () => {
  const parts = [
    { id: "base", name: "Cursos base", color: "teal", points: 1, base: true },
    { id: "lp", name: "Português", color: "blue", points: 10 },
    { id: "ti", name: "TI", color: "green", points: 60 },
  ];
  it("em gotas: cada assunto que depende do curso traz UMA lição base, logo antes dele", () => {
    const p = buildPlan(
      base({
        order: "minha",
        parts: [parts[0], parts[1], parts[2]],
        topics: [
          topic("b1", "base"),
          topic("b2", "base"),
          topic("lp1", "lp"),
          topic("java", "ti", { requires: ["b1", "b2"] }),
          topic("py", "ti", { requires: ["b1", "b2"] }),
        ],
      }),
    );
    const seq = p.days.flatMap((d) => d.activities.filter((a) => a.kind === "estudo").map((a) => a.topicId));
    expect(seq).toEqual(["lp1", "b1", "java", "b2", "py"]);
    const acts = p.days.flatMap((d) => d.activities);
    expect(acts.find((a) => a.topicId === "b1")!.reason).toMatch(/prepara para “Assunto java”/);
    expect(acts.find((a) => a.topicId === "b2")!.reason).toMatch(/prepara para “Assunto py”/);
    expect(acts.find((a) => a.topicId === "b1")!.minutes).toBe(20);
  });
  it("num dia de 1h, lição base (20 min) e o assunto (40 min) cabem juntos; lição base não gera revisão", () => {
    const p = buildPlan(
      base({
        parts,
        weekMinutes: [0, 60, 60, 60, 60, 60, 0],
        topics: [topic("b1", "base"), topic("b2", "base", { firstSession: "2026-11-27" }), topic("java", "ti", { requires: ["b1"] })],
      }),
    );
    const first = p.days[0].activities.filter((a) => a.kind === "estudo");
    expect(first.map((a) => [a.topicId, a.minutes])).toEqual([
      ["b1", 20],
      ["java", 40],
    ]);
    const revs = p.days.flatMap((d) => d.activities).filter((a) => a.kind === "revisao");
    expect(revs.every((a) => a.topicId === "java")).toBe(true);
    expect(revs.length).toBe(3);
  });
  it("se o assunto não cabe junto, a lição base entra sozinha e o assunto vem no próximo dia", () => {
    const p = buildPlan(
      base({
        parts,
        weekMinutes: [0, 60, 60, 60, 60, 60, 0],
        topics: [
          topic("b1", "base"),
          topic("lp0", "lp", { firstSession: "2026-11-29", rev: { rev_24h: false, rev_7d: true, rev_30d: true } }),
          topic("java", "ti", { requires: ["b1"] }),
        ],
      }),
    );
    expect(p.days[0].activities.map((a) => [a.kind, a.topicId, a.minutes])).toEqual([
      ["revisao", "lp0", 20],
      ["estudo", "b1", 20],
    ]);
    expect(p.days[0].activities[1].reason).toMatch(/no próximo dia de estudo/);
    expect(p.days[1].activities.map((a) => [a.topicId, a.minutes])).toEqual([["java", 60]]);
  });
  it("lição base sem dependente pendente vai para o fim, e lição já estudada não volta", () => {
    const p = buildPlan(
      base({
        parts,
        topics: [
          topic("b1", "base", { firstSession: "2026-11-20" }),
          topic("b9", "base"),
          topic("lp1", "lp"),
          topic("java", "ti", { requires: ["b1"] }),
        ],
      }),
    );
    const seq = p.days.flatMap((d) => d.activities.filter((a) => a.kind === "estudo").map((a) => a.topicId));
    expect(seq.at(-1)).toBe("b9");
    expect(seq).not.toContain("b1");
  });
});
