/**
 * Redação / discursiva: regras do concurso (vindas de exams.essay, em formatos diferentes por edital) num formato só,
 * estimativa de linhas da folha e a nota final a partir dos critérios (puro e testado).
 */
export interface EssayCriterion {
  name: string;
  max: number;
}

export interface EssayRules {
  kind: "dissertativo-argumentativo" | "discursiva" | "redacao";
  /** "Redação dissertativa-argumentativa", "Questão discursiva"… */
  label: string;
  /** Pontos de UMA redação/questão. */
  maxScore: number;
  /** Nota mínima para não ser eliminado (na mesma escala), quando o edital dá um número. */
  minScore: number | null;
  /** Como o edital descreve o mínimo, para mostrar ao aluno. */
  minNote: string | null;
  /** Faixa de linhas da folha [mín, máx]. */
  lines: [number, number];
  /** O edital não diz as linhas: a faixa é só referência de treino. */
  linesAssumed: boolean;
  criteria: EssayCriterion[];
  /** O que zera a nota, quando o edital diz. */
  zeroRules: string | null;
  /** Quantas questões discursivas a prova tem (1 para redação). */
  questions: number;
}

const NICE: Record<string, string> = {
  pertinencia_ao_tema: "Pertinência ao tema",
  dominio_do_conteudo: "Domínio do conteúdo",
  fundamentacao_metodologica: "Fundamentação metodológica",
  organizacao_coesao: "Organização e coesão",
  norma_padrao: "Norma-padrão",
  conteudo: "Conteúdo",
  estrutura: "Estrutura",
  linguagem: "Linguagem",
};
const nice = (k: string) => NICE[k] ?? k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, " ");

type Raw = Record<string, unknown> | null | undefined;

/** Normaliza exams.essay. Sem redação no edital: null. */
export function essayRules(raw: Raw): EssayRules | null {
  if (!raw || typeof raw !== "object") return null;
  const tipo = String(raw.tipo ?? "");
  const crit = raw.criterios;
  const lines = Array.isArray(raw.linhas) && raw.linhas.length === 2 ? (raw.linhas.map(Number) as [number, number]) : null;

  if (tipo === "discursiva") {
    const perQ = Number(raw.linhas_por_questao) || 20;
    const criteria =
      crit && typeof crit === "object" && !Array.isArray(crit)
        ? Object.entries(crit as Record<string, number>).map(([k, v]) => ({ name: nice(k), max: Number(v) }))
        : [{ name: "Conteúdo", max: 10 }];
    const max = criteria.reduce((s, c) => s + c.max, 0);
    return {
      kind: "discursiva",
      label: "Questão discursiva",
      maxScore: max,
      minScore: null,
      minNote: typeof raw.minimo === "string" ? raw.minimo : null,
      lines: [Math.max(5, Math.round(perQ * 0.5)), perQ],
      linesAssumed: !raw.linhas_por_questao,
      criteria,
      zeroRules: null,
      questions: Number(raw.questoes) || 1,
    };
  }

  const total = Number(raw.pontos) || 100;
  let criteria: EssayCriterion[];
  if (Array.isArray(crit)) {
    // Lista sem pesos (ex.: BB/Cesgranrio): divide os pontos igualmente.
    const each = Math.round((total / Math.max(1, crit.length)) * 100) / 100;
    criteria = crit.map((c) => ({ name: String(c).charAt(0).toUpperCase() + String(c).slice(1), max: each }));
  } else if (crit && typeof crit === "object") {
    criteria = Object.entries(crit as Record<string, number>).map(([k, v]) => ({ name: nice(k), max: Number(v) }));
  } else criteria = [{ name: "Conteúdo", max: total }];
  const maxScore = Math.round(criteria.reduce((s, c) => s + c.max, 0) * 100) / 100;
  const min = Number(raw.minimo ?? raw.nota_minima);
  return {
    kind: tipo === "dissertativo-argumentativo" ? "dissertativo-argumentativo" : "redacao",
    label: tipo === "dissertativo-argumentativo" ? "Redação dissertativa-argumentativa" : "Redação",
    maxScore,
    minScore: Number.isFinite(min) && min > 0 ? min : null,
    minNote: Number.isFinite(min) && min > 0 ? `mínimo de ${min} de ${maxScore} pontos` : null,
    lines: lines ?? [20, 30],
    linesAssumed: !lines,
    criteria,
    zeroRules: typeof raw.nota_zero === "string" ? raw.nota_zero : null,
    questions: 1,
  };
}

/** Linhas que o texto ocupa numa folha de prova (~68 caracteres por linha manuscrita; cada parágrafo começa linha nova). */
export const CHARS_PER_LINE = 68;
export function estimateLines(text: string): number {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean)
    .reduce((s, p) => s + Math.max(1, Math.ceil(p.length / CHARS_PER_LINE)), 0);
}

export const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Nota final: soma dos critérios, cada um limitado ao seu máximo; zerada se a IA apontou motivo de nota zero. */
export function finalScore(
  rules: EssayRules,
  given: { name: string; score: number }[],
  zeroed: boolean,
): { score: number; parts: (EssayCriterion & { score: number })[] } {
  const parts = rules.criteria.map((c, i) => {
    const g = given.find((x) => x.name === c.name) ?? given[i];
    const v = Math.min(c.max, Math.max(0, Number(g?.score) || 0));
    return { ...c, score: zeroed ? 0 : Math.round(v * 100) / 100 };
  });
  return { score: Math.round(parts.reduce((s, p) => s + p.score, 0) * 100) / 100, parts };
}
