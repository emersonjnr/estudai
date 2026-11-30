import { describe, expect, it } from "vitest";
import { groupExams, splitTitle } from "./exam-groups";

const ex = (id: string, title: string) => ({ id, title });

describe("groupExams", () => {
  it("junta cargos do mesmo edital e deixa os sozinhos com o título inteiro", () => {
    const g = groupExams([
      ex("1", "SEDUC-SP 01/2026 – PEFM · Matemática"),
      ex("2", "Santos 01/2025 – PEB I"),
      ex("3", "SEDUC-SP 01/2026 – PEFM · Ciências"),
    ]);
    expect(g).toHaveLength(2);
    expect(g[0].title).toBe("SEDUC-SP 01/2026");
    expect(g[0].items.map((i) => i.label)).toEqual(["PEFM · Ciências", "PEFM · Matemática"]);
    expect(g[1]).toMatchObject({ key: "2", title: "Santos 01/2025 – PEB I", items: [{ label: "Santos 01/2025 – PEB I" }] });
  });

  it("título sem separador vira grupo de um", () => {
    expect(groupExams([ex("9", "Banco do Brasil")])[0].title).toBe("Banco do Brasil");
    expect(splitTitle("A – B – C")).toEqual({ prefix: "A", label: "B – C" });
  });
});
