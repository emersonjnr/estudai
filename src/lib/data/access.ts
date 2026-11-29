import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { computeAccess, type AccessState, type Feature, type SubscriptionLite } from "@/domain/access";
import { GRACE_DAYS } from "@/lib/billing/plans";

/** Lê o acesso do aluno (RLS: só os dados dele). */
export async function getAccess(supabase: SupabaseClient, userId: string): Promise<AccessState> {
  const [{ data: profile }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("trial_ends_at").eq("user_id", userId).maybeSingle(),
    supabase.from("subscriptions").select("plan, status, paid_until").eq("user_id", userId).returns<SubscriptionLite[]>(),
  ]);
  return computeAccess(profile?.trial_ends_at ?? null, subs ?? [], new Date(), GRACE_DAYS);
}

export const PAYWALL_MESSAGE: Record<Feature, string> = {
  estudar: "Seu período grátis acabou. Assine para continuar estudando: seu caderno e seus cards continuam salvos.",
  ia_basica: "Seu período grátis acabou. Assine para usar a IA.",
  ia_plus: "Este recurso faz parte do IA+ (R$ 9,99 a mais por mês).",
  simulado: "Os simulados fazem parte da assinatura.",
};

/** Para as Server Actions: devolve a mensagem de bloqueio, ou null se pode. */
export async function blockedReason(supabase: SupabaseClient, userId: string, feature: Feature): Promise<string | null> {
  const a = await getAccess(supabase, userId);
  return a.can[feature] ? null : PAYWALL_MESSAGE[feature];
}
