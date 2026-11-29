/** Versão sem "server-only" de getAccess (usada por módulos que os scripts de teste também importam). */
import type { SupabaseClient } from "@supabase/supabase-js";
import { computeAccess, type AccessState, type SubscriptionLite } from "@/domain/access";
import { GRACE_DAYS } from "@/lib/billing/plans";

export async function getAccessFor(supabase: SupabaseClient, userId: string): Promise<AccessState> {
  const [{ data: profile }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("trial_ends_at").eq("user_id", userId).maybeSingle(),
    supabase.from("subscriptions").select("plan, status, paid_until").eq("user_id", userId).returns<SubscriptionLite[]>(),
  ]);
  return computeAccess(profile?.trial_ends_at ?? null, subs ?? [], new Date(), GRACE_DAYS);
}
