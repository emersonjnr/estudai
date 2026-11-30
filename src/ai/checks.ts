/**
 * Regras automáticas do pipeline de qualidade (CLAUDE.md, diretriz de IA nº 4).
 * Rodam DEPOIS da geração e ANTES de qualquer revisão. Falha bloqueante = questão não publica.
 */
export interface GeneratedQuestion {
  enunciado: string;
  correta: string;
  distratores: string[];
  trecho_da_fonte: string;
  confianca: "alta" | "media" | "baixa";
}

export interface CheckIssue {
  code: string;
  blocking: boolean;
  detail: string;
}

const FORBIDDEN = [
  /todas as (alternativas )?anteriores/i,
  /nenhuma das (alternativas )?anteriores/i,
  /^\s*[A-E]\s*[).-]\s/, // letra no início ("B) ...")
  /^\s*[IVX]{1,4}\s*[-–).]\s/, // numeração romana solta no início ("III - ...")
];

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[“”"']/g, "")
    .trim();

export function checkQuestion(q: GeneratedQuestion, referencia: string, nAlternativas = 4): CheckIssue[] {
  const issues: CheckIssue[] = [];
  const all = [q.correta, ...q.distratores];

  if (q.distratores.length !== nAlternativas - 1) {
    issues.push({ code: "n_alternativas", blocking: true, detail: `${all.length} alternativas; esperado ${nAlternativas}.` });
  }
  if (new Set(all.map(norm)).size !== all.length) {
    issues.push({ code: "alternativas_repetidas", blocking: true, detail: "Há alternativas iguais." });
  }
  for (const alt of all) {
    if (FORBIDDEN.some((r) => r.test(alt))) {
      issues.push({ code: "alternativa_proibida", blocking: true, detail: alt.slice(0, 80) });
    }
  }
  // O trecho pode vir cortado com reticências: cada pedaço precisa estar LITERALMENTE na fonte.
  const ref = norm(referencia);
  const pieces = q.trecho_da_fonte
    .split(/\s*(?:\[\.\.\.\]|\.\.\.|…)\s*/)
    .map((p) => norm(p).replace(/^[\s,;:.]+|[\s,;:.]+$/g, ""))
    .filter((p) => p.length >= 12);
  if (!pieces.length || !pieces.every((p) => ref.includes(p))) {
    issues.push({ code: "sem_base_na_fonte", blocking: true, detail: "trecho_da_fonte não aparece na referência." });
  }
  const avgDistr = q.distratores.reduce((s, d) => s + d.length, 0) / Math.max(q.distratores.length, 1);
  if (avgDistr > 0 && q.correta.length > avgDistr * 1.6) {
    issues.push({ code: "correta_mais_longa", blocking: false, detail: "A correta é bem mais longa que as outras (dá pista)." });
  }
  if (q.confianca === "baixa") {
    issues.push({ code: "confianca_baixa", blocking: true, detail: "A própria IA marcou baixa confiança." });
  }
  return issues;
}
