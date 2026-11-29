/**
 * Qual modelo faz cada tarefa de IA. ÚNICO lugar para trocar (CLAUDE.md, seção 4: "escolha de modelo por tarefa").
 *
 * Implantações no Microsoft Foundry (recurso em AZURE_FOUNDRY_RESOURCE), criadas em 29/11/2026:
 *   - claude-sonnet-5-5 → US$ 2 / US$ 10 por milhão de tokens (entrada/saída)
 *   - gpt-6-luna        → US$ 0,10 / US$ 0,50 (Claude Haiku não estava disponível na assinatura)
 *
 * Regra: tarefa onde erro custa caro (questão publicada, gabarito, correção de redação, leitura de prova) → Sonnet.
 * Tarefa curta, frequente e de baixo risco → Luna. Toda troca deve passar pelo eval (scripts/ai/eval.mts).
 */
export type Provider = "foundry-anthropic" | "foundry-openai";
export type Effort = "low" | "medium" | "high";

export interface ModelChoice {
  provider: Provider;
  /** Nome da implantação no Foundry. */
  deployment: string;
  /** Só Claude: profundidade de raciocínio (custo × qualidade). */
  effort?: Effort;
  maxOutputTokens: number;
}

/** US$ por milhão de tokens (entrada, saída). Atualize quando o preço mudar. */
export const PRICES_USD_PER_MTOK: Record<string, { input: number; output: number }> = {
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "gpt-6-luna": { input: 0.1, output: 0.5 },
};

const sonnet = (effort: Effort, maxOutputTokens: number): ModelChoice => ({
  provider: "foundry-anthropic",
  deployment: "claude-sonnet-5-5",
  effort,
  maxOutputTokens,
});
const luna = (maxOutputTokens: number): ModelChoice => ({
  provider: "foundry-openai",
  deployment: "gpt-6-luna",
  maxOutputTokens,
});

export const TASK_MODEL = {
  // Qualidade crítica
  gerar_questoes: sonnet("high", 16000),
  revisar_questoes: sonnet("high", 8000),
  extrair_prova_pdf: sonnet("medium", 32000),
  corrigir_redacao: sonnet("high", 8000),
  extrair_edital_pdf: sonnet("medium", 16000),
  // Barato e frequente
  conferir_resposta: luna(1200),
  me_explica: luna(1200),
  caderno_para_cards: luna(4000),
  classificar_topico: luna(400),
} as const satisfies Record<string, ModelChoice>;

export type AiTask = keyof typeof TASK_MODEL;

export function estimateCostUsd(deployment: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES_USD_PER_MTOK[deployment];
  if (!p) return 0;
  return (inputTokens * p.input + outputTokens * p.output) / 1_000_000;
}
