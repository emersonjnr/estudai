import { describe, expect, it } from "vitest";
import { chunkText, detectKind, detectTitle, suggestTopic } from "./material";

describe("material", () => {
  const lei =
    "LEI Nº 9.613, DE 3 DE MARÇO DE 1998\nDispõe sobre os crimes de lavagem\nArt. 1º Ocultar ou dissimular\n\nArt. 2º O processo\n\nArt. 3º (Revogado)";
  it("reconhece lei e título", () => {
    expect(detectKind(lei)).toBe("lei");
    expect(detectTitle(lei)).toBe("Lei 9.613 de 3 de março de 1998");
  });

  it("resumo de autor e conteúdo", () => {
    expect(detectKind("Ideias-chave de Ferreiro e Teberosky (1979)\nNível pré-silábico...", "ferreiro.txt")).toBe("autor");
    expect(detectKind("Juros simples e compostos\nM = C(1+i)^n")).toBe("conteudo");
    expect(detectTitle("[CONTEÚDO]\nMatemática financeira para o BB\n---\n...")).toBe("Matemática financeira para o BB");
  });

  it("sugere o assunto pelas palavras e números", () => {
    const topics = [
      { id: "ldb", title: "LDB – Lei 9.394/1996" },
      { id: "lav", title: "Prevenção à lavagem de dinheiro (Lei 9.613/1998)" },
      { id: "x", title: "Ortografia e crase" },
    ];
    expect(suggestTopic(lei + " lavagem de dinheiro prevenção", topics)).toBe("lav");
    expect(suggestTopic("texto sem relação nenhuma com nada", topics)).toBeNull();
  });

  it("divide texto longo em trechos, repetindo o cabeçalho", () => {
    const header = "[LEGISLAÇÃO]\nLei X\n---\n";
    const body = [...Array(40)].map((_, i) => `Art. ${i + 1}º ${"texto ".repeat(80)}`).join("\n\n");
    const parts = chunkText(header + body, 5000);
    expect(parts.length).toBeGreaterThan(3);
    expect(parts.every((p) => p.startsWith(header) && p.length <= 5000)).toBe(true);
    expect(chunkText("curto", 5000)).toEqual(["curto"]);
  });
});
