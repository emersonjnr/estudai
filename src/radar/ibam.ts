/**
 * Leitor do site do IBAM (HTML do servidor, em Latin-1). Funções puras: recebem o HTML e devolvem dados.
 * Estrutura conferida em 29/11/2026:
 *   lista:   <a href="/informacoes/<id>/"><h3>…TÍTULO…</h3></a>, <p class="tipo">, <p class="edital">, "Inscrições de <b>dd/mm/aaaa</b> a <b>…</b>", "Quantidade de Vagas <b>N</b>"
 *   detalhe: <p class="situacaoConcurso"><b>Situação:</b> …</p>; cargos em <td>; documentos <a data-astv="RÓTULO" href="https://anexos…pdf">
 * Se o site mudar, os testes com HTML de exemplo quebram e o admin vê o erro da fonte.
 */
export interface IbamListItem {
  externalId: string;
  title: string;
  category: string | null;
  edital: string | null;
  registrationStart: string | null; // YYYY-MM-DD
  registrationEnd: string | null;
  vacancies: number | null;
}

export interface IbamDetail {
  title: string | null;
  situation: string | null;
  cargos: string[];
  documents: { label: string; url: string }[];
}

// O site mistura acentos "de verdade" com códigos HTML (ex.: CUBAT&Atilde;O, N&ordm;).
const NAMED: Record<string, string> = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", ordm: "º", ordf: "ª", deg: "°", ndash: "–", mdash: "—",
  ccedil: "ç", Ccedil: "Ç",
};
// Vogais acentuadas do português: &aacute; &Atilde; &ecirc; &ocirc; …
const ACCENTS: Record<string, Record<string, string>> = {
  acute: { a: "á", e: "é", i: "í", o: "ó", u: "ú" },
  grave: { a: "à", e: "è", i: "ì", o: "ò", u: "ù" },
  circ: { a: "â", e: "ê", i: "î", o: "ô", u: "û" },
  tilde: { a: "ã", o: "õ", n: "ñ" },
  uml: { a: "ä", e: "ë", i: "ï", o: "ö", u: "ü" },
};
for (const [suffix, letters] of Object.entries(ACCENTS)) {
  for (const [letter, ch] of Object.entries(letters)) {
    NAMED[letter + suffix] = ch;
    NAMED[letter.toUpperCase() + suffix] = ch.toUpperCase();
  }
}
const decodeEntities = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-zA-Z]+);/g, (m, n) => NAMED[n] ?? m);
const text = (html: string) => decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const isoFromBr = (br: string | undefined) => {
  const m = br?.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};

/** Bytes da página → texto (o site serve Latin-1/Windows-1252). */
export function decodeIbam(bytes: ArrayBuffer | Uint8Array): string {
  return new TextDecoder("windows-1252").decode(bytes);
}

export function parseIbamList(html: string): IbamListItem[] {
  const out = new Map<string, IbamListItem>();
  // Cada concurso é um <li class="item">…</li>
  for (const m of html.matchAll(/<li class="item">([\s\S]*?)<\/li>/g)) {
    const block = m[1];
    const id = block.match(/href="\/informacoes\/(\d+)\/"/)?.[1];
    const title = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1];
    if (!id || !title || out.has(id)) continue;
    const insc = block.match(/Inscri[\s\S]{0,20}?de\s*<b>([^<]+)<\/b>\s*a\s*<b>([^<]+)<\/b>/);
    const vagas = block.match(/Quantidade de Vagas<\/span>\s*<b>\s*(\d+)\s*<\/b>/);
    out.set(id, {
      externalId: id,
      title: text(title),
      category: text(block.match(/<p class="tipo">([\s\S]*?)<\/p>/)?.[1] ?? "") || null,
      edital: text(block.match(/<p class="edital">([\s\S]*?)<\/p>/)?.[1] ?? "").replace(/^Edital nº\s*/i, "") || null,
      registrationStart: isoFromBr(insc?.[1]),
      registrationEnd: isoFromBr(insc?.[2]),
      vacancies: vagas ? Number(vagas[1]) : null,
    });
  }
  return [...out.values()];
}

export function parseIbamDetail(html: string): IbamDetail {
  const situation = html.match(/class="situacaoConcurso"[^>]*>\s*<b>[^<]*<\/b>\s*([^<]+)</)?.[1];
  // Título do concurso: o <h3> com o nome (os do menu têm class="menu-…").
  const title = [...html.matchAll(/<h3>([\s\S]*?)<\/h3>/g)].map((m) => text(m[1])).find((t) => /CONCURSO|PROCESSO|SELETIVO|VESTIBULAR/i.test(t));
  const cargos = [...html.matchAll(/<td[^>]*>\s*([^<]{3,160}?)\s*<\/td>/g)]
    .map((m) => decodeEntities(m[1]).trim())
    .filter((t) => /[A-ZÀ-Ü]{3}/.test(t) && t === t.toUpperCase() && !/^\d/.test(t));
  const documents = [...html.matchAll(/<a[^>]*data-astv="([^"]+)"[^>]*href="(https:\/\/[^"]+\.pdf)"/g)].map((m) => ({
    label: decodeEntities(m[1]).trim(),
    url: m[2],
  }));
  return { title: title ?? null, situation: situation ? text(situation) : null, cargos: [...new Set(cargos)], documents };
}
