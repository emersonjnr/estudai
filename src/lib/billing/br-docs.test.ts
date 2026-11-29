import { describe, expect, it } from "vitest";
import { formatTaxId, validCNPJ, validCPF } from "./br-docs";

describe("CPF e CNPJ", () => {
  it("aceita válidos (com ou sem máscara)", () => {
    expect(validCPF("529.982.247-25")).toBe(true);
    expect(validCNPJ("11.222.333/0001-81")).toBe(true);
  });
  it("recusa dígito errado e sequência repetida", () => {
    expect(validCPF("529.982.247-24")).toBe(false);
    expect(validCPF("111.111.111-11")).toBe(false);
    expect(validCNPJ("11.222.333/0001-80")).toBe(false);
  });
  it("formata", () => {
    expect(formatTaxId("52998224725")).toBe("529.982.247-25");
  });
});
