/**
 * Quem pode fazer o quê (regra pura e testada).
 *   - Período grátis (30 dias): tudo, inclusive IA+ (com cota de teste).
 *   - Assinante: conforme o plano.
 *   - Sem plano depois do grátis: só LEITURA — vê e exporta o próprio caderno e cards.
 */
export type AccessLevel = "gratis" | "essencial" | "essencial_ia" | "leitura";
export type Feature = "estudar" | "ia_basica" | "ia_plus" | "simulado";

export interface SubscriptionLite {
  plan: "essencial" | "essencial_ia";
  status: "PENDENTE" | "ATIVA" | "ATRASADA" | "CANCELADA";
  paid_until: string | null; // YYYY-MM-DD
}

export interface AccessState {
  level: AccessLevel;
  trialDaysLeft: number; // 0 se acabou
  paidUntil: string | null;
  can: Record<Feature, boolean>;
}

const DAY = 86_400_000;

export function computeAccess(
  trialEndsAt: string | null,
  subs: SubscriptionLite[],
  now: Date = new Date(),
  graceDays = 3,
): AccessState {
  const trialLeftMs = trialEndsAt ? new Date(trialEndsAt).getTime() - now.getTime() : 0;
  // tolerância de 1 min: relógios do banco e do servidor diferem por segundos
  const trialDaysLeft = Math.max(0, Math.ceil((trialLeftMs - 60_000) / DAY));

  // Assinatura com acesso pago vigente (inclusive cancelada, até o fim do que já pagou), com tolerância.
  const today = now.toISOString().slice(0, 10);
  const valid = subs
    .filter((s) => s.paid_until && s.status !== "PENDENTE")
    .filter((s) => {
      const limit = new Date(new Date(s.paid_until + "T23:59:59Z").getTime() + graceDays * DAY).toISOString().slice(0, 10);
      return limit >= today;
    })
    .sort((a, b) => (b.paid_until ?? "").localeCompare(a.paid_until ?? ""));
  const best = valid.find((s) => s.plan === "essencial_ia") ?? valid[0];

  let level: AccessLevel;
  if (best) level = best.plan;
  else if (trialLeftMs > 0) level = "gratis";
  else level = "leitura";

  const can: Record<Feature, boolean> = {
    estudar: level !== "leitura",
    ia_basica: level !== "leitura",
    ia_plus: level === "essencial_ia" || level === "gratis",
    simulado: level !== "leitura",
  };
  return { level, trialDaysLeft, paidUntil: best?.paid_until ?? null, can };
}

/** Próxima data paga: um mês depois do vencimento da mensalidade (ou de hoje, se já passou). */
export function extendPaidUntil(dueDate: string, currentPaidUntil: string | null): string {
  const base = currentPaidUntil && currentPaidUntil > dueDate ? currentPaidUntil : dueDate;
  const [y, m, d] = base.split("-").map(Number);
  const next = new Date(Date.UTC(y, m, d)); // mês seguinte (Date ajusta 31/01 → 03/03; corrigimos abaixo)
  if (next.getUTCDate() !== d) next.setUTCDate(0); // último dia do mês seguinte
  return next.toISOString().slice(0, 10);
}
