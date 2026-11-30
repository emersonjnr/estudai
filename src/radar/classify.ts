/** Classificação dos itens do radar (pura e testada). */
export const BAIXADA = ["SANTOS", "SÃO VICENTE", "SAO VICENTE", "GUARUJÁ", "GUARUJA", "PRAIA GRANDE", "CUBATÃO", "CUBATAO", "BERTIOGA", "MONGAGUÁ", "MONGAGUA", "ITANHAÉM", "ITANHAEM", "PERUÍBE", "PERUIBE"];

const norm = (s: string) => s.toUpperCase().normalize("NFC");

/** É da Baixada? Olha o começo do título ("PRAIA GRANDE - CONCURSO…"), evitando "Santos Dumont" etc. */
export function regionMatch(title: string): boolean {
  const t = norm(title);
  return BAIXADA.some(
    (city) =>
      t.startsWith(city + " ") ||
      t.startsWith(city + "-") ||
      t.includes(`PREFEITURA MUNICIPAL DE ${city}`) ||
      t.includes(`ESTÂNCIA BALNEÁRIA DE ${city}`) ||
      // Formato do PCI: "Câmara de Guarujá - SP abre…", "Prefeitura de Santos - SP …" (o "- SP" evita Santos Dumont - MG)
      new RegExp(String.raw`\b(DE|DO|DA)\s+${city}\s*-\s*SP\b`).test(t),
  );
}

export function teacherMatch(cargos: string[], title = ""): boolean {
  const all = norm([title, ...cargos].join(" | "));
  // "EDUCADOR SOCIAL" e afins NÃO são docência (caso real: Cubatão 04/2026); "educador infantil/de creche" é.
  return /PROFESSOR|DOCENTE|\bPEB\b|MAGIST[ÉE]RIO|EDUCADOR (INFANTIL|DE CRECHE)/.test(all);
}

export function documentKind(label: string): "edital" | "retificacao" | "gabarito" | "resultado" | "convocacao" | "outro" {
  const l = norm(label);
  if (/RETIFICA/.test(l)) return "retificacao";
  if (/GABARITO/.test(l)) return "gabarito";
  if (/CONVOCA/.test(l)) return "convocacao";
  if (/RESULTADO|CLASSIFICA|HOMOLOGA/.test(l)) return "resultado";
  if (/EDITAL DE ABERTURA|^0?1\s*-\s*EDITAL/.test(l)) return "edital";
  return "outro";
}

/** Impressão digital do que importa num item (para saber se mudou). */
export function itemSignature(i: { title: string; situation: string | null; registrationStart: string | null; registrationEnd: string | null; vacancies: number | null; cargos: string[] }) {
  return JSON.stringify([i.title, i.situation, i.registrationStart, i.registrationEnd, i.vacancies, [...i.cargos].sort()]);
}
