/**
 * Filtro de questões (estilo "filtrar e resolver"): origem, matéria, assunto, banca, ano, prova e situação.
 * Puro: recebe a lista de questões já com os metadados e a última resposta do aluno.
 * Os filtros vivem na URL (?origem=provas&materia=portugues&banca=IBAM…), então um "caderno" é só uma URL salva.
 */
/** "todas" (padrão): provas anteriores e inéditas juntas, pela matéria e assunto das provas. */
export type Origin = "todas" | "provas" | "ineditas";
export type Situation = "todas" | "nao_resolvidas" | "resolvidas" | "erradas";

export interface QFilter {
  origem: Origin;
  materias: string[];
  assunto: string | null;
  bancas: string[];
  anoMin: number | null;
  prova: string | null;
  situacao: Situation;
  /** Provas anteriores: incluir matérias de outros cargos (saúde, direito…). Padrão: só as da carreira do aluno. */
  todas: boolean;
}

export interface FilterItem {
  id: string;
  /** Área (provas anteriores) ou parte do edital (inéditas). */
  materia: string;
  /** Assunto do edital (só inéditas). */
  assunto: string | null;
  banca: string | null;
  ano: number | null;
  /** Prova de origem (só provas anteriores). */
  prova: string | null;
  /** Na origem "todas": de onde vem a questão. */
  kind?: "banco" | "provas";
}

export const SITUATIONS: Record<Situation, string> = {
  todas: "Todas",
  nao_resolvidas: "Não resolvidas",
  resolvidas: "Já resolvidas",
  erradas: "Errei da última vez",
};

type Params = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);
const one = (v: string | string[] | undefined) => list(v)[0] ?? null;

export function parseFilter(sp: Params): QFilter {
  const ano = Number(one(sp.ano));
  const sit = one(sp.situacao);
  return {
    origem: one(sp.origem) === "ineditas" ? "ineditas" : one(sp.origem) === "provas" ? "provas" : "todas",
    materias: list(sp.materia),
    assunto: one(sp.assunto),
    bancas: list(sp.banca),
    anoMin: Number.isInteger(ano) && ano >= 1990 && ano <= 2100 ? ano : null,
    prova: one(sp.prova),
    situacao: sit && sit in SITUATIONS ? (sit as Situation) : "todas",
    todas: one(sp.todas) === "1",
  };
}

/** Filtro → query string (sem "?"), na mesma forma que parseFilter lê. */
export function filterQuery(f: QFilter): string {
  const p = new URLSearchParams();
  p.set("origem", f.origem);
  for (const m of f.materias) p.append("materia", m);
  if (f.assunto) p.set("assunto", f.assunto);
  for (const b of f.bancas) p.append("banca", b);
  if (f.anoMin) p.set("ano", String(f.anoMin));
  if (f.prova) p.set("prova", f.prova);
  if (f.situacao !== "todas") p.set("situacao", f.situacao);
  if (f.todas) p.set("todas", "1");
  return p.toString();
}

export function applyFilter(items: FilterItem[], f: QFilter, last: Map<string, boolean>): FilterItem[] {
  return items.filter((q) => {
    if (f.materias.length && !f.materias.includes(q.materia)) return false;
    if (f.assunto && q.assunto !== f.assunto) return false;
    if (f.bancas.length && (!q.banca || !f.bancas.includes(q.banca))) return false;
    if (f.anoMin && (q.ano == null || q.ano < f.anoMin)) return false;
    if (f.prova && q.prova !== f.prova) return false;
    if (f.situacao === "nao_resolvidas" && last.has(q.id)) return false;
    if (f.situacao === "resolvidas" && !last.has(q.id)) return false;
    if (f.situacao === "erradas" && last.get(q.id) !== false) return false;
    return true;
  });
}

/** Quantas questões cada valor tem dentro do resultado (para mostrar "Português (120)"). */
export function countBy<K extends keyof FilterItem>(items: FilterItem[], key: K): Map<NonNullable<FilterItem[K]>, number> {
  const m = new Map<NonNullable<FilterItem[K]>, number>();
  for (const q of items) {
    const v = q[key];
    if (v != null) m.set(v as NonNullable<FilterItem[K]>, (m.get(v as NonNullable<FilterItem[K]>) ?? 0) + 1);
  }
  return m;
}

/** Sorteia até `n` do resultado: as que o aluno ainda não fez primeiro, depois as que errou, depois o resto. */
export function pickFiltered(items: FilterItem[], last: Map<string, boolean>, n: number, rng: () => number = Math.random): string[] {
  const shuffle = <T>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fresh = shuffle(items.filter((q) => !last.has(q.id)));
  const wrong = shuffle(items.filter((q) => last.get(q.id) === false));
  const right = shuffle(items.filter((q) => last.get(q.id) === true));
  return [...fresh, ...wrong, ...right].slice(0, n).map((q) => q.id);
}

/** Ordena os ids sorteados por matéria e depois por assunto (na ordem dada), para o bloco vir organizado. */
export function groupByMateria(ids: string[], items: FilterItem[], materiaOrder: string[], assuntoOrder: string[]): string[] {
  const byId = new Map(items.map((q) => [q.id, q]));
  const rank = (order: string[], v: string | null) => {
    const i = v == null ? -1 : order.indexOf(v);
    return i < 0 ? order.length : i;
  };
  return ids
    .map((id, i) => ({ id, i, q: byId.get(id) }))
    .sort(
      (a, b) =>
        rank(materiaOrder, a.q?.materia ?? null) - rank(materiaOrder, b.q?.materia ?? null) ||
        rank(assuntoOrder, a.q?.assunto ?? null) - rank(assuntoOrder, b.q?.assunto ?? null) ||
        a.i - b.i,
    )
    .map((x) => x.id);
}
