import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonFigure } from "./lesson-figure";
import { sanitizeFigures, type Figure } from "@/domain/figure";

const item = (rotulo: string, extra: Record<string, unknown> = {}) => ({
  rotulo,
  detalhe: `sobre ${rotulo}`,
  icone: "Monitor",
  sub: [],
  valor: null,
  ...extra,
});
const raw = (tipo: string, parte: number, extra: Record<string, unknown> = {}) => ({
  parte,
  tipo,
  titulo: `Figura ${tipo}`,
  itens: [],
  colunas: [],
  linhas: [],
  codigo: "",
  linguagem: "",
  legenda: "Olhe a diferença.",
  ...extra,
});

describe("sanitizeFigures", () => {
  it("descarta tipo errado, parte inexistente, parte repetida e figura incompleta; limita a 3", () => {
    const f = sanitizeFigures(
      [
        raw("comparacao", 0, { itens: [item("Desktop"), item("Notebook", { icone: "Laptop" })] }),
        raw("comparacao", 0, { itens: [item("A"), item("B")] }), // mesma parte
        raw("desenho", 1),
        raw("fluxo", 9, { itens: [item("a"), item("b"), item("c")] }),
        raw("tabela", 1, { colunas: ["x"], linhas: [["1"]] }), // tabela pequena demais
        raw("barras", 2, { itens: [item("a", { valor: 1 }), item("b", { valor: null })] }), // barra sem número
        raw("codigo", 3, { codigo: "x = 1\nprint(x)", linguagem: "Python" }),
      ],
      5,
    );
    expect(f.map((x) => `${x.tipo}:${x.parte}`)).toEqual(["comparacao:0", "codigo:3"]);
  });
  it("ícone fora da lista vira 'nenhum' e textos longos são cortados", () => {
    const [f] = sanitizeFigures([raw("comparacao", 0, { itens: [item("x".repeat(80), { icone: "Unicorn" }), item("B")] })], 1);
    expect(f.itens[0].icone).toBe("nenhum");
    expect(f.itens[0].rotulo.length).toBeLessThanOrEqual(48);
  });
});

describe("LessonFigure", () => {
  const all: Figure[] = sanitizeFigures(
    [
      raw("comparacao", 0, { itens: [item("Desktop", { sub: ["fica na mesa"] }), item("Notebook", { icone: "Laptop" })] }),
      raw("fluxo", 1, { itens: [item("Colocação"), item("Ocultação"), item("Integração")] }),
      raw("ciclo", 2, { itens: [item("Planejar"), item("Fazer"), item("Checar"), item("Agir")] }),
    ],
    4,
  ).concat(
    sanitizeFigures([raw("camadas", 0, { itens: [item("Registradores"), item("Cache"), item("RAM"), item("Disco")] })], 1),
    sanitizeFigures([raw("barras", 0, { itens: [item("A", { valor: 10 }), item("B", { valor: 30 })] })], 1),
    sanitizeFigures(
      [
        raw("hierarquia", 0, {
          itens: [item("Aprendizado"), item("Supervisionado", { sub: ["classificação", "regressão"] }), item("Não supervisionado")],
        }),
        raw("tabela", 1, {
          colunas: ["i", "soma"],
          linhas: [
            ["1", "1"],
            ["2", "3"],
          ],
        }),
        raw("codigo", 2, { codigo: "para i de 1 até 3\n  soma ← soma + i", linguagem: "Pseudocódigo" }),
        raw("barras", 3, { itens: [item("A", { valor: 10 }), item("B", { valor: 30 })] }),
      ],
      4,
    ),
  );
  it("desenha os 8 tipos sem erro e com o texto fiel", () => {
    expect(all).toHaveLength(8);
    for (const f of all) {
      const html = renderToStaticMarkup(createElement(LessonFigure, { figure: f }));
      expect(html).toContain("<figure");
      expect(html).toContain("Olhe a diferença.");
    }
    const cmp = renderToStaticMarkup(createElement(LessonFigure, { figure: all[0] }));
    expect(cmp).toContain("Desktop");
    expect(cmp).toContain("fica na mesa");
    expect(cmp).toContain("<svg"); // ícone
    const tab = renderToStaticMarkup(createElement(LessonFigure, { figure: all.find((x) => x.tipo === "tabela")! }));
    expect(tab).toContain("<table");
  });
});

describe("tabela de formas", () => {
  const fig = (linhas: string[][]): Figure => ({
    ...(raw("tabela", 0) as unknown as Figure),
    itens: [],
    colunas: ["Forma", "Significado"],
    linhas,
  });
  const svgs = (html: string) => (html.match(/<svg/g) ?? []).length;

  it("desenha a forma ao lado do nome quando a tabela é de símbolos", () => {
    const html = renderToStaticMarkup(
      createElement(LessonFigure, {
        figure: fig([
          ["Oval", "Início ou fim"],
          ["Retângulo", "Processamento"],
          ["Paralelogramo", "Entrada ou saída"],
          ["Losango", "Decisão"],
        ]),
      }),
    );
    expect(svgs(html)).toBeGreaterThanOrEqual(4);
  });

  it("não enfeita tabela comum", () => {
    const html = renderToStaticMarkup(
      createElement(LessonFigure, {
        figure: fig([
          ["RAM", "Volátil"],
          ["ROM", "Não volátil"],
        ]),
      }),
    );
    expect(svgs(html)).toBe(0);
  });
});
