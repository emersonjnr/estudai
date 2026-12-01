/**
 * Cotas mensais de IA e regra do simulado (puro e testado).
 * Custos de referência: Luna ~R$ 0,001 por chamada; correção de redação também na Luna (~R$ 0,02).
 * Redação: 4 correções por mês em todos os planos (1 por semana, como o plano de estudos sugere).
 */
import type { AccessLevel } from "./access";

export type QuotaGroup = "ia_basica" | "caderno_cards" | "redacao" | "analise_texto";

export const TASK_GROUP: Record<string, QuotaGroup> = {
  conferir_resposta: "ia_basica",
  me_explica: "ia_basica",
  caderno_para_cards: "caderno_cards",
  corrigir_redacao: "redacao",
  analisar_texto: "analise_texto",
};

/** Limite por mês (0 = não incluso no plano). */
export const MONTHLY_QUOTA: Record<AccessLevel, Record<QuotaGroup, number>> = {
  gratis: { ia_basica: 100, caderno_cards: 5, redacao: 4, analise_texto: 10 },
  essencial: { ia_basica: 300, caderno_cards: 0, redacao: 4, analise_texto: 0 },
  essencial_ia: { ia_basica: 600, caderno_cards: 60, redacao: 4, analise_texto: 150 },
  leitura: { ia_basica: 0, caderno_cards: 0, redacao: 0, analise_texto: 0 },
};

export const GROUP_LABEL: Record<QuotaGroup, string> = {
  ia_basica: "conferir resposta / me explica",
  caderno_cards: "caderno → cards",
  redacao: "correção de redação",
  analise_texto: "analisar o texto",
};

export interface QuotaCheck {
  allowed: boolean;
  used: number;
  limit: number;
  reason?: "nao_incluso" | "esgotada";
}

export function checkQuota(level: AccessLevel, group: QuotaGroup, usedThisMonth: number): QuotaCheck {
  const limit = MONTHLY_QUOTA[level][group];
  if (limit === 0) return { allowed: false, used: usedThisMonth, limit, reason: "nao_incluso" };
  if (usedThisMonth >= limit) return { allowed: false, used: usedThisMonth, limit, reason: "esgotada" };
  return { allowed: true, used: usedThisMonth, limit };
}

/** Início do mês corrente em São Paulo, em ISO (para contar o uso). */
export function monthStartISO(now: Date = new Date()): string {
  const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(now).split("-");
  // 00:00 em SP = 03:00 UTC (SP não tem horário de verão desde 2019)
  return `${y}-${m}-01T03:00:00.000Z`;
}

/**
 * Simulado: assinante faz quando quiser. No período grátis, só o SIMULADO FINAL:
 * 1 simulado, liberado na última semana antes da prova (ou a qualquer momento se não há data).
 */
export function canStartMock(level: AccessLevel, daysToExam: number | null, mocksDone: number): { allowed: boolean; reason?: string } {
  if (level === "essencial" || level === "essencial_ia") return { allowed: true };
  if (level === "leitura") return { allowed: false, reason: "Os simulados fazem parte da assinatura." };
  if (mocksDone >= 1) return { allowed: false, reason: "No período grátis você tem 1 simulado. Assine para fazer quantos quiser." };
  if (daysToExam != null && daysToExam > 7) {
    return {
      allowed: false,
      reason: `Seu simulado final libera na última semana antes da prova (faltam ${daysToExam} dias). Assinantes fazem simulados a qualquer momento.`,
    };
  }
  return { allowed: true };
}
