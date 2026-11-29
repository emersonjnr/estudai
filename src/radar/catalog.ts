/** Do item do radar para o catálogo (puro e testado). */
import { BAIXADA } from "./classify";

export function cityFromTitle(title: string): string | null {
  const t = title.toUpperCase();
  const hit = BAIXADA.find((c) => t.startsWith(c + " ") || t.startsWith(c + "-") || t.includes(` DE ${c}`));
  if (!hit) return null;
  const pretty: Record<string, string> = {
    "SAO VICENTE": "São Vicente",
    GUARUJA: "Guarujá",
    CUBATAO: "Cubatão",
    MONGAGUA: "Mongaguá",
    ITANHAEM: "Itanhaém",
    PERUIBE: "Peruíbe",
  };
  return pretty[hit] ?? hit.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());
}

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function editalNumber(title: string): string | null {
  return title.match(/N[º°O.]?\s*(\d{1,3}\/\d{4})/i)?.[1] ?? title.match(/(\d{1,3}\/\d{4})/)?.[1] ?? null;
}

export function situationFromDates(start: string | null, end: string | null, today: string) {
  if (start && today < start) return "previsto" as const;
  if (end && today > end) return "inscricoes_encerradas" as const;
  if (start || end) return "inscricoes_abertas" as const;
  return "previsto" as const;
}
