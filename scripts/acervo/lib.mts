/**
 * Acervo local de PDFs de concursos (no PC do dono): leitura do nome do arquivo, texto (unpdf) e OCR grátis
 * (tesseract.js) só nas páginas sem texto. Nada aqui roda na Vercel.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extractText, getDocumentProxy, renderPageAsImage } from "unpdf";
import { detectMeta, type DocKind } from "../../src/corpus/detect-meta";

export const ACERVO_DIR = "acervo-local";

/**
 * Tira a marca d'água do site de onde o PDF foi baixado: ela traz, codificados, o IP de quem baixou e a data.
 * Nunca deve ir para a IA nem para o app. Também atrapalhava o OCR (a marca tem muitas letras e a página
 * escaneada parecia já ter texto).
 */
export function limparMarca(t: string): string {
  return t
    .replace(/pcimark\w*\s*[A-Za-z0-9+/=:]*/g, " ")
    .replace(/(?:https?:\/\/)?(?:www)?\.?pciconcursos\.com\.br\S*/gi, " ")
    .replace(/[ \t]{2,}/g, " ");
}

/** Versão da limpeza do texto em cache (sobe quando a limpeza muda: o indexador refaz os textos antigos). */
export const TEXT_VERSION = 2;

export interface AcervoItem {
  /** Versão da limpeza do texto (TEXT_VERSION). */
  v?: number;
  id: string; // sha256 do arquivo
  file: string; // caminho absoluto
  name: string;
  bytes: number;
  mtime: number;
  pages: number;
  ocrPages: number;
  /** Lido com OCR ligado (páginas escaneadas já tratadas). */
  ocr: boolean;
  chars: number;
  kind: DocKind;
  banca: string | null;
  orgao: string | null;
  ano: number | null;
  cargo: string | null;
  cidade: string | null;
  /** Enviado ao app (source_exams.id), se já foi. */
  sentId?: string;
}

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Padrão dos arquivos baixados: "Cargo_Ano_Banca_Órgão[_prova|_gabarito|_edital][_N].pdf".
 * Ex.: "Administrador_2005_FCC_Pref. Santos_SP_gabarito_2.pdf". Sem tipo no nome = prova.
 */
export function parseFileName(name: string) {
  const base = name.replace(/\.pdf$/i, "");
  const m = /^(.+?)_((?:19|20)\d{2})_([^_]+)_(.+)$/.exec(base);
  if (!m) return parseKebab(base);
  let rest = m[4].replace(/_\d+$/, "");
  let kind: DocKind | null = null;
  const t = /_(prova|gabarito|edital|retificacao|retificação)$/i.exec(rest);
  if (t) {
    kind = /gabarito/i.test(t[1]) ? "gabarito" : /edital|retific/i.test(t[1]) ? "edital" : "prova";
    rest = rest.slice(0, t.index);
  }
  const orgao = rest.replace(/_/g, "/").trim();
  const cidade = /santos/i.test(orgao) ? "Santos" : (/(?:Pref\.?|Prefeitura( de)?)\s+([^/]+)/i.exec(orgao)?.[2]?.trim() ?? null);
  return { cargo: m[1].trim(), ano: Number(m[2]), banca: m[3].trim(), orgao, kind, cidade };
}

export async function sha256(buf: Uint8Array) {
  return createHash("sha256").update(buf).digest("hex");
}

/** OCR: um "worker" do tesseract reaproveitado entre páginas (o 1º uso baixa o modelo de português, ~15 MB). */
let workerP: Promise<import("tesseract.js").Worker> | null = null;
async function ocrWorker() {
  if (!workerP) workerP = import("tesseract.js").then((t) => t.createWorker("por", 1, { cachePath: ACERVO_DIR }));
  return workerP;
}
export async function closeOcr() {
  if (workerP) await (await workerP).terminate();
  workerP = null;
}

/** Texto do PDF; páginas com menos de 40 letras passam pelo OCR (render 2x para melhorar a leitura). */
export async function readPdf(file: string, opts: { ocr?: boolean; onPage?: (p: number, total: number, ocr: boolean) => void } = {}) {
  const buf = new Uint8Array(await readFile(file));
  const id = await sha256(buf);
  const pdf = await getDocumentProxy(buf.slice());
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  const pages = text as string[];
  let ocrPages = 0;
  if (opts.ocr !== false) {
    for (let i = 0; i < pages.length; i++) {
      pages[i] = limparMarca(pages[i]);
      const letters = pages[i].replace(/[^\p{L}]/gu, "").length;
      if (letters >= 40) continue;
      opts.onPage?.(i + 1, totalPages, true);
      const png = await renderPageAsImage(pdf, i + 1, { canvasImport: () => import("@napi-rs/canvas"), scale: 2 });
      const { data } = await (await ocrWorker()).recognize(Buffer.from(png));
      if (data.text.trim().length > pages[i].trim().length) {
        pages[i] = limparMarca(data.text);
        ocrPages++;
      }
    }
  }
  if (opts.ocr === false) for (let i = 0; i < pages.length; i++) pages[i] = limparMarca(pages[i]);
  return { id, bytes: buf.length, pages: totalPages, ocrPages, text: pages.join("\n\n") };
}

/** Junta o que o nome diz (confiável) com o que o texto mostra (detector sem IA). */
export function metaFor(name: string, text: string, knownBoards: string[]) {
  const f = parseFileName(name);
  const d = detectMeta(text.slice(0, 40000), knownBoards);
  return {
    kind: (f?.kind ?? d.kind) as DocKind,
    banca: f?.banca ?? d.boardSlug,
    orgao: f?.orgao ?? d.orgLabel,
    ano: f?.ano ?? d.year,
    cargo: f?.cargo ?? null,
    cidade: f?.cidade ?? null,
  };
}

/** Slug de banca a partir do nome do arquivo ("INSTITUTO MAIS" → "instituto-mais"). */
export const boardSlugOf = (banca: string) =>
  fold(banca)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Busca simples, sem acento e sem diferenciar maiúsculas; todas as palavras precisam aparecer. */
export function searchText(text: string, q: string) {
  const terms = fold(q)
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (!terms.length) return { hits: 0, snippet: "" };
  const f = fold(text);
  let hits = 0;
  for (const t of terms) {
    let n = 0;
    for (let i = f.indexOf(t); i >= 0 && n < 999; i = f.indexOf(t, i + t.length)) n++;
    if (!n) return { hits: 0, snippet: "" };
    hits += n;
  }
  const at = f.indexOf(terms[0]);
  const snippet = text
    .slice(Math.max(0, at - 160), at + 240)
    .replace(/\s+/g, " ")
    .trim();
  return { hits, snippet };
}

/** Órgãos conhecidos no padrão "banca-ano-orgao-cargo-tipo.pdf" (o mais longo primeiro). */
const ORGAOS_KEBAB: [string, string][] = [
  ["banco-do-brasil", "Banco do Brasil"],
  ["banco-da-amazonia", "Banco da Amazônia"],
  ["banco-do-nordeste", "Banco do Nordeste"],
  ["caixa-economica-federal", "Caixa Econômica Federal"],
  ["caixa", "Caixa Econômica Federal"],
  ["banese", "Banese"],
  ["banrisul", "Banrisul"],
  ["bndes", "BNDES"],
  ["bacen", "Banco Central"],
];
const ACENTOS: Record<string, string> = {
  escriturario: "Escriturário",
  tecnico: "Técnico",
  cientifico: "Científico",
  informacao: "Informação",
  microrregiao: "Microrregião",
  bancario: "Bancário",
  analista: "Analista",
  ti: "TI",
  i: "I",
  ii: "II",
  iii: "III",
};
const PEQUENAS = new Set(["de", "da", "do", "das", "dos", "e"]);

/**
 * Padrão "banca-ano-orgao-cargo-tipo[-N].pdf" (ex.: "cesgranrio-2021-banco-do-brasil-agente-de-tecnologia-prova.pdf").
 * "prova-b" no meio do nome é a versão do caderno e fica no cargo, para parear com o gabarito da mesma versão.
 */
function parseKebab(base: string) {
  const m = /^([a-z0-9]+(?:-[a-z]+)?)-((?:19|20)\d{2})-(.+)-(prova|gabarito|edital)(?:-\d+)?$/i.exec(base);
  if (!m) return null;
  const rest = m[3].toLowerCase();
  const org = ORGAOS_KEBAB.find(([slug]) => rest === slug || rest.startsWith(`${slug}-`));
  if (!org) return null;
  const cargoSlug = rest.slice(org[0].length + 1);
  const versao = /-prova-([a-z])$/.exec(cargoSlug);
  const words = (versao ? cargoSlug.slice(0, versao.index) : cargoSlug).split("-").filter(Boolean);
  const cargo =
    words.map((w, i) => ACENTOS[w] ?? (i > 0 && PEQUENAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ") +
    (versao ? ` (prova ${versao[1].toUpperCase()})` : "");
  const kind: DocKind = m[4].toLowerCase() === "gabarito" ? "gabarito" : m[4].toLowerCase() === "edital" ? "edital" : "prova";
  return { cargo: cargo || org[1], ano: Number(m[2]), banca: m[1].toUpperCase(), orgao: org[1], kind, cidade: null };
}
