import sanitizeHtml from "sanitize-html";

/**
 * HTML do caderno: só formatação simples (o mesmo do protótipo). Roda no servidor antes de salvar.
 * Marca-texto vira <mark>. Tudo o mais (script, estilo, links, atributos) é removido.
 */
export function sanitizeNotes(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["b", "strong", "i", "em", "u", "ul", "ol", "li", "br", "p", "div", "mark", "h3"],
    allowedAttributes: {},
    transformTags: {
      span: (_tag, attribs) =>
        /background/i.test(attribs.style ?? "") ? { tagName: "mark", attribs: {} } : { tagName: "span", attribs: {} },
    },
    exclusiveFilter: (frame) => frame.tag === "span" && !frame.text.trim(),
  }).slice(0, 200_000);
}

export function notesToText(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
