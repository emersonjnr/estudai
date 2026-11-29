import { describe, expect, it } from "vitest";
import { computeAccess, extendPaidUntil, type SubscriptionLite } from "./access";

const NOW = new Date("2026-12-15T12:00:00Z");
const sub = (p: Partial<SubscriptionLite>): SubscriptionLite => ({ plan: "essencial", status: "ATIVA", paid_until: "2027-01-10", ...p });

describe("acesso", () => {
  it("dentro dos 30 dias grátis: tudo liberado, inclusive IA+", () => {
    const a = computeAccess("2026-12-20T00:00:00Z", [], NOW);
    expect(a.level).toBe("gratis");
    expect(a.trialDaysLeft).toBe(5);
    expect(a.can).toEqual({ estudar: true, ia_basica: true, ia_plus: true, simulado: true });
  });

  it("grátis acabou e não assinou: só leitura", () => {
    const a = computeAccess("2026-12-01T00:00:00Z", [], NOW);
    expect(a.level).toBe("leitura");
    expect(a.can.estudar).toBe(false);
    expect(a.can.ia_basica).toBe(false);
  });

  it("assinante Essencial: estuda, mas sem IA+", () => {
    const a = computeAccess("2026-12-01T00:00:00Z", [sub({})], NOW);
    expect(a.level).toBe("essencial");
    expect(a.can.estudar).toBe(true);
    expect(a.can.ia_plus).toBe(false);
  });

  it("assinante com IA+", () => {
    expect(computeAccess(null, [sub({ plan: "essencial_ia" })], NOW).can.ia_plus).toBe(true);
  });

  it("cobrança só criada (PENDENTE) não libera nada", () => {
    expect(computeAccess("2026-12-01T00:00:00Z", [sub({ status: "PENDENTE", paid_until: null })], NOW).level).toBe("leitura");
  });

  it("atrasou: 3 dias de tolerância, depois bloqueia", () => {
    expect(computeAccess(null, [sub({ status: "ATRASADA", paid_until: "2026-12-13" })], NOW).level).toBe("essencial");
    expect(computeAccess(null, [sub({ status: "ATRASADA", paid_until: "2026-12-10" })], NOW).level).toBe("leitura");
  });

  it("cancelou: continua até o fim do que já pagou", () => {
    expect(computeAccess(null, [sub({ status: "CANCELADA", paid_until: "2026-12-31" })], NOW).level).toBe("essencial");
  });
});

describe("renovação", () => {
  it("um mês depois do vencimento", () => {
    expect(extendPaidUntil("2026-12-15", null)).toBe("2027-01-15");
  });
  it("31/01 vira o último dia de fevereiro", () => {
    expect(extendPaidUntil("2027-01-31", null)).toBe("2027-02-28");
  });
  it("pagou adiantado: soma a partir do que já estava pago", () => {
    expect(extendPaidUntil("2026-12-15", "2027-01-15")).toBe("2027-02-15");
  });
});
