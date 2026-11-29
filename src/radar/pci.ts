/**
 * Leitor da lista regional do PCI Concursos (agregador: cobre TODAS as bancas).
 * Uso: só DETECTAR concursos e guardar o link; nada de baixar PDFs (o robots.txt do PCI proíbe /*.pdf).
 * Estrutura conferida em 29/11/2026: cada concurso é um <div class="na" data-url="…/noticias/…"> com
 *   .ca (título no atributo title do <a>), .cc (UF), .cd (vagas e salário<br><span>cargos<br><span>escolaridade), .ce (datas).
 */
export interface PciItem {
  externalId: string; // slug da notícia
  url: string;
  title: string;
  uf: string | null;
  vacancies: number | null;
  cargos: string[];
  registrationStart: string | null;
  registrationEnd: string | null;
}

const clean = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
const iso = (br?: string) => {
  const m = br?.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};

export function parsePciList(html: string): PciItem[] {
  const out = new Map<string, PciItem>();
  const blocks = html.split(/<div class="na"/).slice(1);
  for (const raw of blocks) {
    const url = raw.match(/data-url="(https:\/\/www\.pciconcursos\.com\.br\/noticias\/[^"]+)"/)?.[1];
    const title = raw.match(/<div class="ca"><a [^>]*title="([^"]+)"/)?.[1];
    if (!url || !title) continue;
    const id = url.split("/noticias/")[1].replace(/\/$/, "");
    if (out.has(id)) continue;
    const cd = raw.match(/<div class="cd">([\s\S]*?)<\/div>/)?.[1] ?? "";
    const vagas = clean(cd).match(/(\d+)\s+vagas?/i);
    // Cargos: o 1º <span> do .cd, antes da escolaridade.
    const cargosTxt = cd.match(/<span>([\s\S]*?)<br>/)?.[1] ?? "";
    const datas = [...clean(raw.match(/<div class="ce">([\s\S]*?)<\/div>/)?.[1] ?? "").matchAll(/\d{2}\/\d{2}\/\d{4}/g)].map((m) => m[0]);
    out.set(id, {
      externalId: id,
      url,
      title: clean(title),
      uf: clean(raw.match(/<div class="cc">([\s\S]*?)<\/div>/)?.[1] ?? "") || null,
      vacancies: vagas ? Number(vagas[1]) : null,
      cargos: clean(cargosTxt)
        .split(/\s*,\s*/)
        .map((c) => c.trim())
        .filter(Boolean),
      // Uma data só = último dia de inscrição; duas = início e fim.
      registrationStart: datas.length > 1 ? iso(datas[0]) : null,
      registrationEnd: iso(datas[datas.length - 1]),
    });
  }
  return [...out.values()];
}
