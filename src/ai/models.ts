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
export type Provider = "foundry-anthropic" | "foundry-openai" | "groq" | "cerebras";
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
  // Groq no plano grátis: custo zero (limites de requisições por minuto/dia).
  "openai/gpt-oss-120b": { input: 0, output: 0 },
  "openai/gpt-oss-20b": { input: 0, output: 0 },
  // Cerebras no plano grátis (conferente reserva): custo zero.
  "gpt-oss-120b": { input: 0, output: 0 },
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

/**
 * Decisão do dono do produto (29/11/2026): o Sonnet NÃO gera questões; no máximo CONFERE (revisar_questoes).
 * Geração fica com modelo barato (Luna em produção; Groq grátis em dev).
 */
export const TASK_MODEL = {
  // Qualidade crítica
  gerar_questoes: luna(16000),
  revisar_questoes: sonnet("high", 8000),
  extrair_prova_pdf: sonnet("medium", 32000),
  corrigir_redacao: luna(6000),
  tema_redacao: luna(8000),
  extrair_edital_pdf: sonnet("medium", 16000),
  // Barato e frequente
  conferir_resposta: luna(1200),
  me_explica: luna(1200),
  caderno_para_cards: luna(4000),
  cards_do_assunto: luna(3000),
  ilustrar_aula: luna(5000),
  classificar_topico: luna(400),
  // Organizar em questões o TEXTO de uma prova (o texto sai do PDF sem IA): barato.
  estruturar_prova_texto: luna(8000),
  // Conteúdo programático de um edital → assuntos (os números da prova são conferidos à mão).
  estruturar_edital_texto: luna(8000),
  // Provas anteriores: ler o gabarito oficial (transcrição) e resolver as que ficaram sem gabarito (vai para revisão).
  ler_gabarito: luna(4000),
  resolver_questoes: luna(6000),
  // IA+: interpretação do texto de apoio (cache por texto: 1 chamada serve a todos).
  analisar_texto: luna(2500),
  // Teoria rápida de um assunto (uma vez por assunto, serve a todos os alunos).
  primeiro_contato: luna(3000),
  // Aula guiada em partes (uma vez por assunto, serve a todos): mais longa que o primeiro contato.
  aula_guiada: luna(20000),
  // Matéria e assunto de cada questão das provas anteriores (em lote, uma vez por questão).
  classificar_prova: luna(3000),
  // Assunto do edital → assuntos das provas anteriores (uma vez por assunto do catálogo).
  mapear_assunto: luna(4000),
  // A questão de prova anterior dá para resolver só com o texto extraído do PDF? (uma vez por conteúdo)
  completude_questao: luna(3000),
  // Segunda opinião às cegas nas respostas da IA das provas anteriores: outro modelo (Groq, grátis) que o que resolveu (Luna).
  conferir_gabarito: { provider: "groq", deployment: "openai/gpt-oss-120b", maxOutputTokens: 4000 } as ModelChoice,
  // Reserva do conferente quando a cota diária grátis do Groq acaba: mesmo modelo, outro provedor grátis (Cerebras).
  conferir_gabarito_reserva: { provider: "cerebras", deployment: "gpt-oss-120b", maxOutputTokens: 4000 } as ModelChoice,
} as const satisfies Record<string, ModelChoice>;

export type AiTask = keyof typeof TASK_MODEL;

/**
 * MODO DEV (padrão): tudo no Groq, grátis, para desenvolver e testar sem custo.
 * MODO PROD (AI_MODE=prod): modelos pagos do Foundry acima.
 * Tarefas com PDF não existem no Groq: em dev elas só rodam no Foundry com AI_ALLOW_PAID=1.
 */
const groq = (deployment: "openai/gpt-oss-120b" | "openai/gpt-oss-20b", maxOutputTokens: number): ModelChoice => ({
  provider: "groq",
  deployment,
  maxOutputTokens,
});

export const DEV_TASK_MODEL: Partial<Record<AiTask, ModelChoice>> = {
  gerar_questoes: groq("openai/gpt-oss-120b", 16000),
  revisar_questoes: groq("openai/gpt-oss-120b", 8000),
  corrigir_redacao: groq("openai/gpt-oss-120b", 8000),
  tema_redacao: groq("openai/gpt-oss-120b", 8000),
  conferir_resposta: groq("openai/gpt-oss-20b", 2000),
  me_explica: groq("openai/gpt-oss-20b", 2000),
  caderno_para_cards: groq("openai/gpt-oss-20b", 4000),
  cards_do_assunto: groq("openai/gpt-oss-20b", 3000),
  ilustrar_aula: groq("openai/gpt-oss-120b", 5000),
  classificar_topico: groq("openai/gpt-oss-20b", 1000),
  // Transcrever texto em questões: o modelo menor basta (e tem cota diária própria).
  estruturar_prova_texto: groq("openai/gpt-oss-20b", 8000),
  estruturar_edital_texto: groq("openai/gpt-oss-20b", 6000),
  ler_gabarito: groq("openai/gpt-oss-20b", 4000),
  resolver_questoes: groq("openai/gpt-oss-120b", 6000),
  analisar_texto: groq("openai/gpt-oss-20b", 3000),
  primeiro_contato: groq("openai/gpt-oss-20b", 3500),
  aula_guiada: groq("openai/gpt-oss-120b", 10000),
  conferir_gabarito: groq("openai/gpt-oss-120b", 4000),
  conferir_gabarito_reserva: TASK_MODEL.conferir_gabarito_reserva,
  classificar_prova: groq("openai/gpt-oss-20b", 3000),
  mapear_assunto: groq("openai/gpt-oss-20b", 4000),
  completude_questao: groq("openai/gpt-oss-20b", 3000),
};

export type AiMode = "dev" | "prod";
export function aiMode(): AiMode {
  return process.env.AI_MODE === "prod" ? "prod" : "dev";
}

export class PaidModelBlockedError extends Error {
  constructor(task: string) {
    super(`A tarefa "${task}" só roda em modelo pago (Foundry). Em dev, rode com AI_ALLOW_PAID=1 se quiser mesmo gastar.`);
    this.name = "PaidModelBlockedError";
  }
}

/** Resolve o modelo da tarefa conforme o modo. Nunca cai em modelo pago sem querer. */
export function resolveModel(task: AiTask): ModelChoice {
  if (aiMode() === "prod") return TASK_MODEL[task];
  const dev = DEV_TASK_MODEL[task];
  if (dev) return dev;
  if (process.env.AI_ALLOW_PAID === "1") return TASK_MODEL[task];
  throw new PaidModelBlockedError(task);
}

export function estimateCostUsd(deployment: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES_USD_PER_MTOK[deployment];
  if (!p) return 0;
  return (inputTokens * p.input + outputTokens * p.output) / 1_000_000;
}
