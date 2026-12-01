import { describe, expect, it } from "vitest";
import { canonSubtopic } from "./past-topics";

describe("canonSubtopic", () => {
  it("acha o nome da lista sem acento nem caixa", () => {
    expect(canonSubtopic("portugues", "regencia e CRASE")).toBe("Regência e crase");
    expect(canonSubtopic("educacao", "LDB")).toBe("LDB (Lei 9.394/96)");
  });
  it("devolve null quando não está na lista", () => {
    expect(canonSubtopic("portugues", "Astronomia")).toBeNull();
    expect(canonSubtopic("matematica", "")).toBeNull();
  });
  it("aceita texto curto nas áreas sem lista", () => {
    expect(canonSubtopic("saude", "  Cirurgia vascular – aneurismas ")).toBe("Cirurgia vascular – aneurismas");
  });
});
