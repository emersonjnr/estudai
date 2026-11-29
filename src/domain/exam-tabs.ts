/**
 * Em que aba do catálogo cada concurso aparece (puro e testado).
 *   abertos   → inscrições abertas
 *   previstos → anunciado, sem edital/inscrição ainda
 *   em_breve  → inscrições encerradas e a prova ainda vai acontecer (ou sem data)
 *   concluidos→ prova já aconteceu (bons para treinar com a prova anterior)
 */
export type ExamTab = "abertos" | "previstos" | "em_breve" | "concluidos";

export const TAB_LABEL: Record<ExamTab, string> = {
  abertos: "Inscrições abertas",
  previstos: "Previstos",
  em_breve: "Prova em breve",
  concluidos: "Concluídos",
};

export function examTab(situation: string, examDate: string | null, today: string): ExamTab {
  if (situation === "prova_realizada" || situation === "homologado") return "concluidos";
  if (examDate && examDate < today) return "concluidos";
  if (situation === "inscricoes_abertas") return "abertos";
  if (situation === "previsto") return "previstos";
  return "em_breve";
}

/** Quantos concursos a pessoa pode estudar ao mesmo tempo (o banco confere de novo). */
export function maxActiveExams(level: "gratis" | "essencial" | "essencial_ia" | "leitura"): number {
  return level === "essencial_ia" || level === "gratis" ? 3 : 1;
}
