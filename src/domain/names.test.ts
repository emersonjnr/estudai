import { describe, expect, it } from "vitest";
import { greetingName } from "./names";

describe("greetingName", () => {
  it("nome e sobrenome, com maiúscula", () => {
    expect(greetingName("emerson oliveira junior")).toBe("Emerson Oliveira");
    expect(greetingName("MARIA")).toBe("Maria");
    expect(greetingName("Ana de Souza")).toBe("Ana Souza");
    expect(greetingName("João McArthur")).toBe("João McArthur");
  });
  it("parece usuário de e-mail ou vazio: null (a tela pede o nome)", () => {
    expect(greetingName("emerson.oliveira.junior.2001")).toBeNull();
    expect(greetingName("joao_silva")).toBeNull();
    expect(greetingName("")).toBeNull();
    expect(greetingName(null)).toBeNull();
  });
});
