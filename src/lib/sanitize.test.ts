import { describe, expect, it } from "vitest";
import { notesToText, sanitizeNotes } from "./sanitize";

describe("sanitização do caderno", () => {
  it("mantém formatação simples", () => {
    expect(sanitizeNotes("<p><b>LDB</b> e <i>ECA</i></p><ul><li>art. 4º</li></ul>")).toBe(
      "<p><b>LDB</b> e <i>ECA</i></p><ul><li>art. 4º</li></ul>",
    );
  });
  it("remove script, eventos, links e estilos", () => {
    const out = sanitizeNotes('<p onclick="x()">oi<script>alert(1)</script><a href="javascript:x">l</a><img src=x onerror=y></p>');
    expect(out).toBe("<p>oil</p>");
  });
  it("marca-texto do editor vira <mark>", () => {
    expect(sanitizeNotes('<span style="background-color: rgb(255, 227, 107);">importante</span>')).toBe("<mark>importante</mark>");
  });
  it("texto puro para a IA", () => {
    expect(notesToText("<p>a</p><ul><li>b</li></ul>")).toBe("ab");
  });
});
