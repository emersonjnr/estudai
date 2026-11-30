/**
 * Matéria (área) de uma questão de prova anterior, para reaproveitar entre concursos:
 * Português e Matemática servem a quase todos; Educação aos de professor; Bancários ao BB.
 */
export const AREAS = {
  portugues: "Língua Portuguesa",
  matematica: "Matemática",
  raciocinio: "Raciocínio lógico",
  ingles: "Inglês",
  informatica: "Informática",
  atualidades: "Atualidades e conhecimentos gerais",
  legislacao: "Legislação e administração pública",
  educacao: "Educação e legislação educacional",
  bancarios: "Conhecimentos bancários e financeiros",
  saude: "Saúde",
  especificos: "Conhecimentos específicos (outros cargos)",
} as const;
export type Area = keyof typeof AREAS;

/** Áreas que mais servem a cada carreira (ordem de exibição). */
export const AREAS_BY_CAREER: Record<string, Area[]> = {
  educacao: ["portugues", "educacao", "matematica", "raciocinio", "legislacao", "informatica", "atualidades", "ingles"],
  bancaria: ["portugues", "matematica", "bancarios", "ingles", "informatica", "raciocinio", "atualidades", "legislacao"],
  // BB Agente de Tecnologia: TI é metade da prova (35 de 70 questões).
  bancaria_ti: ["informatica", "portugues", "matematica", "raciocinio", "ingles", "bancarios", "atualidades", "legislacao"],
};

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const RULES: [Area, RegExp][] = [
  ["ingles", /\bingl|english|lingua estrangeira/],
  ["portugues", /portugu|lingua materna|interpretacao de texto|redacao oficial|^lingua$/],
  ["raciocinio", /raciocinio|logic/],
  ["matematica", /matematic|calculo|estatistic/],
  ["informatica", /informatic|computac|microsoft|windows|excel|word\b|internet/],
  ["bancarios", /bancari|financeir|mercado de capitais|sistema financeiro|contab|economi/],
  ["educacao", /pedagog|educa|ensino|didatic|curricul|bncc|ldb|aprendizagem|alfabetiza|infantil/],
  ["saude", /saude|sus\b|enferm|medic|odonto|farmac|epidemi|fisioter|nutri/],
  ["legislacao", /legisla|direito|administracao publica|estatuto|lei organica|constitu|etica/],
  ["atualidades", /atualidade|conhecimentos gerais|historia|geografia|cultura/],
];

/** Área pela "disciplina" da prova; se não houver, pelo enunciado (pistas fortes só). */
export function areaOf(partName: string | null | undefined, stem = "", cargo = ""): Area {
  const p = fold(partName ?? "");
  // "Conhecimentos Específicos" não diz a matéria: segue para o enunciado e o cargo.
  if (p && !/especific/.test(p)) for (const [a, re] of RULES) if (re.test(p)) return a;
  const s = fold(stem.slice(0, 600));
  if (/\b(the|and|which|according to)\b.*\b(text|author)\b/.test(s)) return "ingles";
  if (/\b(crase|concordancia|regencia|pontuacao|acentuacao|ortografia|figura de linguagem|no texto|do texto|o autor)\b/.test(s)) return "portugues";
  if (/\b(juros|porcentagem|razao|proporcao|equacao|probabilidade)\b/.test(s)) return "matematica";
  const c = fold(cargo);
  const eduCargo = /professor|educa|diretor|pedagog|peb\b|coordenador pedag|supervisor de ensino/.test(c);
  if (
    /\b(ldb|eca\b|bncc|vygotsk|piaget|wallon|freire|pedagog|aprendizagem|curricul|escola|alunos?|educacao|ensino|didatic)/.test(s) &&
    (eduCargo || /\b(ldb|bncc|vygotsk|piaget)/.test(s))
  )
    return "educacao";
  if (/escritur|bancari|caixa\b|agente comercial/.test(c) && /\b(banco|credito|financeir|cmn|bacen|investiment)/.test(s)) return "bancarios";
  if (eduCargo && /especific/.test(p)) return "educacao";
  return "especificos";
}

/** Questão de lei de prova antiga: a resposta pode ter mudado com leis novas. */
export function lawMayBeOutdated(area: string | null, year: number, now = new Date()): boolean {
  return (area === "educacao" || area === "legislacao" || area === "bancarios") && now.getFullYear() - year > 5;
}
