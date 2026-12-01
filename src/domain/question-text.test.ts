import { describe, expect, it } from "vitest";
import { citaTextoAusente, limparEnunciado, limparExplicacao } from "./question-text";

describe("limparEnunciado", () => {
  it("tira 'de acordo com a referência' e ajusta a maiúscula", () => {
    expect(limparEnunciado("Ao planejar, a equipe discute o PPP. De acordo com a referência, o que o PPP registra?")).toBe(
      "Ao planejar, a equipe discute o PPP. O que o PPP registra?",
    );
    expect(limparEnunciado("Considerando a referência, qual conduta é adequada?")).toBe("Qual conduta é adequada?");
  });
  it("não mexe em 'pontos de referência'", () => {
    const s = "Os alunos identificam pontos de referência, como portas e rampas.";
    expect(limparEnunciado(s)).toBe(s);
  });
});

describe("limparExplicacao", () => {
  it("remove frases que citam a ordem das alternativas", () => {
    const e = "A correta define cadeia produtiva como etapas interligadas. O primeiro distrator descreve fluxos. A segunda erra o conceito.";
    expect(limparExplicacao(e)).toBe("A correta define cadeia produtiva como etapas interligadas.");
  });
  it("mantém 'a primeira série' (não é ordem de alternativa)", () => {
    const e = "A classificação prevista exclui a primeira série do ensino fundamental, por isso está incorreta.";
    expect(limparExplicacao(e)).toBe(e);
  });
});

describe("citaTextoAusente", () => {
  it("detecta 'Texto 2' sem o trecho", () => {
    expect(citaTextoAusente("Com base no Texto 2, assinale a alternativa INCORRETA.")).toBe(true);
    expect(citaTextoAusente("Leia o trecho: “a confiança no sistema depende da crença de que o dinheiro estará lá”. No Texto 2…")).toBe(false);
  });
});
