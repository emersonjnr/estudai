import { describe, expect, it } from "vitest";
import { areaOf } from "./areas";

describe("areaOf", () => {
  it("pela disciplina da prova", () => {
    expect(areaOf("Língua Portuguesa")).toBe("portugues");
    expect(areaOf("LÍNGUA INGLESA")).toBe("ingles");
    expect(areaOf("Raciocínio Lógico-Matemático")).toBe("raciocinio");
    expect(areaOf("Conhecimentos Pedagógicos e Legislação de Ensino")).toBe("educacao");
    expect(areaOf("Noções de Informática")).toBe("informatica");
    expect(areaOf("Conhecimentos Bancários")).toBe("bancarios");
    expect(areaOf("Legislação Municipal")).toBe("legislacao");
  });
  it("sem disciplina: só pistas fortes do enunciado", () => {
    expect(areaOf(null, "Assinale a alternativa em que o uso da crase está correto.")).toBe("portugues");
    expect(areaOf(null, "Um capital aplicado a juros compostos...")).toBe("matematica");
    expect(areaOf(null, "Sobre a técnica de sutura...")).toBe("especificos");
  });
});

describe("áreas pelo cargo e lei antiga", () => {
  it("conhecimentos específicos de cargo de educação viram Educação", () => {
    expect(areaOf("Conhecimentos Específicos", "Segundo Vygotsky, a zona de desenvolvimento proximal é", "Assistente de Diretor")).toBe("educacao");
    expect(areaOf(null, "De acordo com a LDB, os sistemas de ensino definirão", "Administrador")).toBe("educacao");
    expect(areaOf("Conhecimentos Específicos", "Sobre a técnica de sutura", "Enfermeiro")).toBe("especificos");
  });
  it("prova de lei com mais de 5 anos ganha aviso", async () => {
    const { lawMayBeOutdated } = await import("./areas");
    expect(lawMayBeOutdated("educacao", 2005, new Date("2026-11-30"))).toBe(true);
    expect(lawMayBeOutdated("portugues", 2005, new Date("2026-11-30"))).toBe(false);
    expect(lawMayBeOutdated("legislacao", 2023, new Date("2026-11-30"))).toBe(false);
  });
});
