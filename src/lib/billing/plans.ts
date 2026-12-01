/** Planos e preços (centavos). Mudou preço aqui → só vale para assinaturas novas. */
export type PlanId = "essencial" | "essencial_ia";

export const TRIAL_DAYS = 30;
/** Dias de tolerância depois do vencimento antes de bloquear (Pix/boleto atrasam). */
export const GRACE_DAYS = 3;

export const PLANS: Record<PlanId, { name: string; priceCents: number; features: string[] }> = {
  essencial: {
    name: "Essencial",
    priceCents: 2999,
    features: [
      "1 concurso por vez: edital, caderno, cards e revisão espaçada",
      "Método Reverso e painel de evolução",
      "IA para conferir resposta e explicar (uso diário)",
      "Simulados no formato da prova",
      "4 redações corrigidas por mês pelos critérios do edital",
    ],
  },
  essencial_ia: {
    name: "Essencial + IA+",
    priceCents: 2999 + 999,
    features: [
      "Tudo do Essencial",
      "Estude até 3 concursos ao mesmo tempo",
      "Caderno → cards e foto do caderno → cards",
      "Mais questões e simulados extras gerados por IA",
    ],
  },
};

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
