import { describe, expect, it } from "vitest";
import { A11Y_INLINE_SCRIPT, DEFAULT_PREFS, parsePrefs, prefsToAttrs } from "./a11y";

describe("preferências de acessibilidade", () => {
  it("sem nada salvo, usa o padrão", () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
  });
  it("lixo ou JSON quebrado não derruba o app", () => {
    expect(parsePrefs("{oops")).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('{"fonte":"gigante","contraste":"sim"}')).toEqual(DEFAULT_PREFS);
  });
  it("limita a velocidade da voz", () => {
    expect(parsePrefs('{"vozVelocidade":5}').vozVelocidade).toBe(1.3);
  });
  it("vira atributos do <html>", () => {
    expect(prefsToAttrs({ ...DEFAULT_PREFS, fonte: "maior", contraste: true })).toMatchObject({
      "data-fonte": "maior",
      "data-contraste": "alto",
      "data-leitura": null,
    });
  });
  it("o script inline aplica as mesmas regras", () => {
    const attrs: Record<string, string> = {};
    const fakeDoc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    const fakeStorage = { getItem: () => JSON.stringify({ fonte: "grande", leituraFacil: true }) };
    new Function("document", "localStorage", A11Y_INLINE_SCRIPT)(fakeDoc, fakeStorage);
    expect(attrs).toEqual({ "data-fonte": "grande", "data-leitura": "facil" });
  });
});
