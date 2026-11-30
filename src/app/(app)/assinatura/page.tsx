import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { getAccess } from "@/lib/data/access";
import { asaasEnabled, asaasSandbox } from "@/lib/billing/asaas";
import { simulateMode, syncUser } from "@/lib/billing/billing";
import { PLANS, brl, type PlanId } from "@/lib/billing/plans";
import { maskTaxId } from "@/lib/billing/br-docs";
import { CancelButton, PaymentCard, PlanPicker, TaxIdForm, type PendingPayment } from "./billing-ui";
import { CreditCard } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Minha assinatura" };

export default function AssinaturaPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando sua assinatura…</p>}>
      <Assinatura />
    </Suspense>
  );
}

const br = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

async function Assinatura() {
  const { supabase, userId } = await requireUser();
  if (asaasEnabled()) await syncUser(userId); // polling de reserva (o webhook é o principal)

  const [access, { data: profile }, { data: subs }] = await Promise.all([
    getAccess(supabase, userId),
    supabase.from("profiles").select("tax_id, trial_ends_at").eq("user_id", userId).maybeSingle(),
    supabase.from("subscriptions").select("id, plan, status, paid_until, value_cents, created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const current = subs?.find((s) => s.status !== "CANCELADA") ?? null;
  const { data: pend } = current
    ? await supabase
        .from("payments")
        .select("id, value_cents, due_date, invoice_url, pix_payload, pix_image")
        .eq("subscription_id", current.id)
        .eq("status", "PENDENTE")
        .order("due_date")
        .limit(1)
    : { data: null };
  const pending = (pend?.[0] ?? null) as PendingPayment | null;
  const payments = !asaasEnabled() && !simulateMode() ? "off" : asaasSandbox() && asaasEnabled() ? "sandbox" : simulateMode() ? "simulado" : "on";

  const statusLine =
    access.level === "gratis"
      ? `🎁 Período grátis: faltam ${access.trialDaysLeft} dia${access.trialDaysLeft === 1 ? "" : "s"} (até ${br(profile?.trial_ends_at ?? null)}). Tudo liberado, inclusive o IA+.`
      : access.level === "leitura"
        ? "📖 Modo leitura: seu período grátis acabou. Você ainda vê e exporta seu caderno e seus cards. Assine para voltar a estudar."
        : `✅ Plano ${PLANS[access.level as PlanId].name} ativo até ${br(access.paidUntil)}.`;

  return (
    <>
      <PageHero eyebrow="Conta" icon={CreditCard} title="Minha assinatura" />
      <p className={access.level === "leitura" ? "note-err" : "note-ok"}>{statusLine}</p>

      {pending && current ? (
        <PaymentCard payment={pending} plan={PLANS[current.plan as PlanId].name} mode={payments} />
      ) : current && (current.status === "ATIVA" || current.status === "ATRASADA") ? (
        <section className="paper-card flex flex-col gap-2">
          <h2 className="text-lg font-bold">Plano {PLANS[current.plan as PlanId].name}</h2>
          <p>
            {brl(current.value_cents)} por mês · {current.status === "ATRASADA" ? "⚠️ mensalidade em atraso" : `pago até ${br(current.paid_until)}`}
          </p>
          <p className="text-sm text-muted">A próxima cobrança chega por e-mail, com Pix, boleto ou cartão.</p>
          <CancelButton subscriptionId={current.id} />
        </section>
      ) : (
        <>
          {payments === "off" && <p className="note-err">Os pagamentos ainda estão sendo configurados. Volte em breve!</p>}
          {profile?.tax_id ? <p className="text-sm text-muted">Pagamento no CPF/CNPJ {maskTaxId(profile.tax_id)}.</p> : <TaxIdForm />}
          <PlanPicker disabled={!profile?.tax_id || payments === "off"} />
        </>
      )}

      <section className="paper-card flex flex-col gap-2 text-sm">
        <h2 className="font-bold">Seus dados são seus</h2>
        <p>Assinando ou não, você pode baixar tudo o que escreveu (caderno, cards, sessões) quando quiser.</p>
        <a href="/api/meus-dados" className="btn self-start">
          ⬇️ Baixar meus dados
        </a>
      </section>
    </>
  );
}
