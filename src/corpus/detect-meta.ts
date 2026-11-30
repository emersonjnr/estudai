/**
 * Detecta, SEM IA, os dados de um PDF de concurso a partir do texto das primeiras páginas:
 * tipo (prova, edital, gabarito), banca, órgão/cidade, ano e um título sugerido.
 * O admin só confirma ou corrige na tela.
 */
export type DocKind = "prova" | "edital" | "gabarito";

export interface DetectedMeta {
  kind: DocKind;
  boardSlug: string | null;
  orgLabel: string | null;
  year: number | null;
  title: string;
  /** O que foi achado com segurança (para a tela destacar o que precisa conferir). */
  sure: { kind: boolean; board: boolean; org: boolean; year: boolean };
}

/** Apelidos de cada banca no texto (slug → expressões). Bancas novas: acrescente aqui. */
export const BOARD_ALIASES: Record<string, string[]> = {
  ibam: ["ibam", "instituto brasileiro de administracao municipal", "ibamsp-concursos"],
  fgv: ["fgv", "fundacao getulio vargas"],
  vunesp: ["vunesp", "fundacao para o vestibular da universidade estadual paulista"],
  cesgranrio: ["cesgranrio", "fundacao cesgranrio"],
  "nosso-rumo": ["nosso rumo", "nossorumo"],
  fcc: ["fundacao carlos chagas"],
  cebraspe: ["cebraspe", "cespe"],
  "instituto-mais": ["instituto mais"],
  avancasp: ["avancasp", "avanca sp"],
};

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const count = (hay: string, needle: string) => {
  let n = 0;
  for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + needle.length)) n++;
  return n;
};

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => (i > 0 && ["de", "da", "do", "das", "dos", "e"].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

export function detectKind(text: string): { kind: DocKind; sure: boolean } {
  const f = fold(text.slice(0, 20000));
  const head = fold(text.slice(0, 1500));
  const options = (text.match(/^\s*\(?[A-E]\)\s+\S/gm) ?? []).length;
  if (/gabarito/.test(head) && !/caderno de (questoes|prova)/.test(head) && options < 8) return { kind: "gabarito", sure: true };
  const editalScore =
    count(f, "edital") + count(f, "das inscricoes") * 3 + count(f, "conteudo programatico") * 3 + count(f, "do cargo") + count(f, "requisitos");
  const provaScore = options / 4 + count(f, "caderno de") * 3 + count(f, "prova objetiva") + count(f, "assinale") * 2 + count(f, "questao");
  if (provaScore > editalScore) return { kind: "prova", sure: provaScore > editalScore * 2 };
  return { kind: "edital", sure: editalScore > provaScore * 2 };
}

export function detectBoard(text: string, known: string[]): { slug: string | null; sure: boolean } {
  const f = fold(text.slice(0, 40000));
  let best: string | null = null;
  let bestN = 0;
  for (const slug of known) {
    const aliases = BOARD_ALIASES[slug] ?? [slug.replace(/-/g, " ")];
    const n = aliases.reduce((s, a) => s + count(f, a), 0);
    if (n > bestN) {
      bestN = n;
      best = slug;
    }
  }
  return { slug: best, sure: bestN >= 2 };
}

export function detectOrg(text: string): string | null {
  const t = text.slice(0, 8000).replace(/\s+/g, " ");
  const f = fold(t);
  if (f.includes("banco do brasil")) return "Banco do Brasil";
  if (f.includes("caixa economica federal")) return "Caixa Econômica Federal";
  if (/secretaria (da|de estado da) educacao do estado de sao paulo|seduc-sp|governo do estado de sao paulo/.test(f)) return "SEDUC-SP";
  const m =
    /PREFEITURA\s+(?:MUNICIPAL\s+|DO\s+MUNIC[IÍ]PIO\s+)?(?:DA\s+ESTÂNCIA\s+BALNEÁRIA\s+|DA\s+ESTANCIA\s+BALNEARIA\s+)?(?:DE|DO|DA)\s+([A-ZÀ-Ú][A-ZÀ-Ú ]{2,40}?)(?=\s*(?:[-–,/.]|ESTADO|SP\b|EDITAL|CONCURSO|\d|$))/i.exec(
      t,
    );
  if (m) return `Prefeitura de ${titleCase(m[1].trim())}`;
  const c = /C[ÂA]MARA\s+MUNICIPAL\s+(?:DE|DO|DA)\s+([A-ZÀ-Ú][A-ZÀ-Ú ]{2,40}?)(?=\s*(?:[-–,/.]|ESTADO|SP\b|EDITAL|\d|$))/i.exec(t);
  if (c) return `Câmara Municipal de ${titleCase(c[1].trim())}`;
  return null;
}

export function detectYear(text: string): { year: number | null; edital: string | null } {
  const head = text.slice(0, 6000);
  const ed = /EDITAL\s+(?:DE\s+[A-ZÀ-Ú ]+\s+)?(?:N[º°o.]*\s*)?(\d{1,4})\s*\/\s*(20\d{2})/i.exec(head);
  if (ed) return { year: Number(ed[2]), edital: `${ed[1].padStart(3, "0")}/${ed[2]}` };
  const years = [...head.matchAll(/\b(20[12]\d)\b/g)].map((m) => Number(m[1]));
  if (!years.length) return { year: null, edital: null };
  const freq = new Map<number, number>();
  for (const y of years) freq.set(y, (freq.get(y) ?? 0) + 1);
  return { year: [...freq].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], edital: null };
}

export function detectCargo(text: string): string | null {
  const t = text.slice(0, 4000).replace(/[ \t]+/g, " ");
  const m =
    /\b(?:CARGO|EMPREGO|FUN[ÇC][ÃA]O)\s*[:\-–]\s*([^\n]{4,80})/i.exec(t) ?? /\b((?:PROFESSOR|ESCRITUR[ÁA]RIO|AGENTE|PEB)[^\n]{0,60})/i.exec(t);
  return m
    ? titleCase(m[1].replace(/[.;]+$/, "").trim())
        .replace(/\bPeb\b/g, "PEB")
        .replace(/\bIi+\b/g, (r) => r.toUpperCase())
    : null;
}

const KIND_LABEL: Record<DocKind, string> = { prova: "Prova", edital: "Edital", gabarito: "Gabarito" };

export function detectMeta(text: string, knownBoards: string[]): DetectedMeta {
  const k = detectKind(text);
  const b = detectBoard(text, knownBoards);
  const org = detectOrg(text);
  const y = detectYear(text);
  const cargo = k.kind === "prova" ? detectCargo(text) : null;
  const parts = [org ?? "Concurso", `${KIND_LABEL[k.kind]}${y.edital ? ` ${y.edital}` : y.year ? ` ${y.year}` : ""}`, cargo].filter(Boolean);
  return {
    kind: k.kind,
    boardSlug: b.slug,
    orgLabel: org,
    year: y.year,
    title: parts.join(" – ").slice(0, 200),
    sure: { kind: k.sure, board: b.sure, org: !!org, year: !!y.year },
  };
}
