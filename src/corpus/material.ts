/**
 * Materiais de referência para gerar questões: detecção do tipo/título/assunto (sem IA)
 * e divisão em trechos que cabem no limite por minuto do modelo grátis.
 */
export type MaterialKind = "lei" | "autor" | "conteudo" | "outro";

/** ~12 mil caracteres ≈ 3–4 mil tokens: cabe com folga no limite do Groq grátis. */
export const CHUNK_CHARS = 12000;

export const STYLES_BY_KIND: Record<MaterialKind, ("proposicoes" | "incorreta" | "situacao_sala" | "lacuna_lei" | "direta")[]> = {
  lei: ["lacuna_lei", "incorreta", "proposicoes", "direta"],
  autor: ["incorreta", "proposicoes", "situacao_sala", "direta"],
  conteudo: ["direta", "incorreta", "proposicoes", "direta"],
  outro: ["direta", "incorreta", "proposicoes"],
};

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const STOP = new Set([
  "art",
  "arts",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "e",
  "a",
  "o",
  "as",
  "os",
  "em",
  "na",
  "no",
  "para",
  "com",
  "lei",
  "por",
  "ao",
  "aos",
  "um",
  "uma",
]);
const words = (t: string) =>
  fold(t)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));

export function detectKind(text: string, fileName = ""): MaterialKind {
  const head = text.slice(0, 15000);
  const arts = (head.match(/(^|\n)\s*Art\.\s*\d+/g) ?? []).length;
  if (arts >= 3 || /\b(LEI|DECRETO|RESOLU[ÇC][ÃA]O)\s+(COMPLEMENTAR\s+)?N[º°o.]*\s*[\d.]+/i.test(head.slice(0, 600))) return "lei";
  const f = fold(`${fileName} ${head.slice(0, 600)}`);
  if (/autor|obra|resumo|ideias-chave|ideias chave|\(\d{4}\)/.test(f)) return "autor";
  return "conteudo";
}

export function detectTitle(text: string, fileName = ""): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 6 && !/^\[.*\]$/.test(l) && !/^(fonte|consultado|escrito|observa)/i.test(l));
  const law = /\b(LEI|DECRETO|RESOLU[ÇC][ÃA]O)\s+(COMPLEMENTAR\s+)?N[º°o.]*\s*([\d.]+)\s*,?\s*(DE\s+[^\n]{0,40})?/i.exec(text.slice(0, 1500));
  if (law)
    return `${law[1].charAt(0).toUpperCase()}${law[1].slice(1).toLowerCase()} ${law[2] ? "Complementar " : ""}${law[3]}${law[4] ? ` ${law[4].toLowerCase()}` : ""}`
      .trim()
      .slice(0, 200);
  const first = lines[0]?.slice(0, 160);
  if (first) return first;
  return (
    fileName
      .replace(/\.(pdf|txt|md)$/i, "")
      .replace(/[_-]+/g, " ")
      .trim()
      .slice(0, 200) || "Material sem título"
  );
}

/** Assunto mais provável: o título de assunto com mais palavras presentes no começo do material. */
export function suggestTopic(text: string, topics: { id: string; title: string }[]): string | null {
  // O começo (título) pesa o dobro do corpo; números de lei ("9.613", "12.764") pesam muito; anos não contam.
  const headText = text.slice(0, 400);
  const bodyText = text.slice(0, 6000);
  const head = new Set(words(headText));
  const body = new Set(words(bodyText));
  let best: string | null = null;
  let bestScore = 0;
  for (const t of topics) {
    const w = [...new Set(words(t.title))];
    if (!w.length) continue;
    const hitHead = w.filter((x) => head.has(x)).length;
    const hitBody = w.filter((x) => body.has(x)).length;
    const laws = t.title.match(/\b\d{1,2}\.\d{3}\b/g) ?? [];
    const lawHead = laws.filter((n) => headText.includes(n)).length;
    const lawBody = laws.filter((n) => bodyText.includes(n)).length;
    const score = (2 * hitHead + hitBody) / w.length + lawHead * 2 + lawBody * 0.5;
    if ((hitBody >= 2 || lawHead >= 1) && score > bestScore) {
      bestScore = score;
      best = t.id;
    }
  }
  return bestScore >= 0.8 ? best : null;
}

/** Divide em trechos de até `max` caracteres, cortando em parágrafo (ou artigo). O cabeçalho vai em todos. */
export function chunkText(text: string, max = CHUNK_CHARS): string[] {
  const sep = text.indexOf("\n---\n");
  const header = sep >= 0 && sep < 1500 ? text.slice(0, sep + 5) : "";
  const body = header ? text.slice(sep + 5) : text;
  if (body.length + header.length <= max) return [text];
  const paras = body.split(/\n\s*\n/);
  const out: string[] = [];
  let cur = "";
  for (const p of paras) {
    const piece = p.length > max - header.length ? (p.match(new RegExp(`[\\s\\S]{1,${max - header.length - 50}}`, "g")) ?? [p]) : [p];
    for (const x of piece) {
      if (cur && cur.length + x.length + 2 > max - header.length) {
        out.push(header + cur);
        cur = "";
      }
      cur = cur ? `${cur}\n\n${x}` : x;
    }
  }
  if (cur) out.push(header + cur);
  return out;
}
