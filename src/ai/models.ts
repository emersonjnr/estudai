/**
 * Qual modelo faz cada tarefa de IA. ÚNICO lugar para trocar (CLAUDE.md, seção 4: "escolha de modelo por tarefa").
 *
 * Implantações no Microsoft Foundry (29/11/2026):
 *   - claude-sonnet-5-5 → US$ 2 / US$ 10 por milhão de tokens (entrada/saída)
 *   - gpt-6-luna        → US$ 0,10 / US$ 0,50 (Claude Haiku não estava disponível na assinatura)
 *
 * Regra: tarefa onde erro custa caro (questão publicada, gabarito, correção de redação, leitura de prova) → Sonnet.
 * Tarefa curta, frequente e de baixo risco → Luna. Toda troca deve passar pelo conjunto de avaliação.
 */
export type Provider = "foundry-anthropic" | "foundry-openai";

export interface ModelChoice {
  provider: Provider;
  /** Nome da implantação no Foundry. */
  deployment: string;
}

const SONNET: ModelChoice = { provider: "foundry-anthropic", deployment: "claude-sonnet-5-5" };
const LUNA: ModelChoice = { provider: "foundry-openai", deployment: "gpt-6-luna" };

export const TASK_MODEL = {
  // Qualidade crítica
  gerar_questoes: SONNET,
  revisar_questoes: SONNET,
  extrair_prova_pdf: SONNET,
  corrigir_redacao: SONNET,
  extrair_edital_pdf: SONNET,
  // Barato e frequente
  conferir_resposta: LUNA,
  me_explica: LUNA,
  caderno_para_cards: LUNA,
  classificar_topico: LUNA,
} as const satisfies Record<string, ModelChoice>;

export type AiTask = keyof typeof TASK_MODEL;
