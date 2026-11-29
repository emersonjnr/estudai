"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { cancelAction, saveTaxIdAction, simulatePayAction, subscribeAction, type BillingResult } from "./actions";
import { PLANS, brl, type PlanId } from "@/lib/billing/plans";
import { useToast } from "@/components/toast";

export interface PendingPayment {
  id: string;
  value_cents: number;
  due_date: string | null;
  invoice_url: string | null;
  pix_payload: string | null;
  pix_image: string | null;
}

export function TaxIdForm() {
  const [state, action, pending] = useActionState<BillingResult | null, FormData>(saveTaxIdAction, null);
  return (
    <form action={action} className="paper-card flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-semibold">
        CPF ou CNPJ de quem vai pagar
        <input name="taxId" inputMode="numeric" className="field" placeholder="000.000.000-00" required maxLength={18} />
      </label>
      <p className="text-sm text-muted">O banco exige o documento de quem paga. Ele só é usado na cobrança.</p>
      <button className="btn" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </button>
      {state && !state.ok && <p className="note-err">{state.message}</p>}
    </form>
  );
}

export function PlanPicker({ disabled }: { disabled: boolean }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <section className="grid gap-3">
      {(Object.keys(PLANS) as PlanId[]).map((id) => {
        const p = PLANS[id];
        return (
          <article key={id} className={`paper-card flex flex-col gap-2 ${id === "essencial_ia" ? "ring-2 ring-[var(--ink)]" : ""}`}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-bold">{p.name}</h2>
              <span className="text-xl font-bold text-ink">
                {brl(p.priceCents)}
                <small className="text-sm font-normal text-muted">/mês</small>
              </span>
            </div>
            <ul className="list-inside list-disc text-sm">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <button
              className="btn-primary"
              disabled={disabled || pending}
              onClick={() =>
                start(async () => {
                  const r = await subscribeAction(id);
                  if (!r.ok) toast(r.message);
                })
              }
            >
              {pending ? "Gerando cobrança…" : `Assinar ${p.name}`}
            </button>
          </article>
        );
      })}
      <p className="text-center text-xs text-muted">Pix, boleto ou cartão · cancele quando quiser · processado pelo Asaas</p>
    </section>
  );
}

export function PaymentCard({ payment, plan, mode }: { payment: PendingPayment; plan: string; mode: string }) {
  const router = useRouter();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  // Enquanto a cobrança está aberta, a página se atualiza a cada 6 s (o webhook confirma; isto é a reserva).
  useEffect(() => {
    const h = setInterval(() => router.refresh(), 6000);
    return () => clearInterval(h);
  }, [router]);

  return (
    <section className="paper-card flex flex-col items-center gap-3 text-center">
      <h2 className="text-xl font-bold">
        Pague {brl(payment.value_cents)} · {plan}
      </h2>
      <p className="animate-pulse text-sm font-semibold text-muted">⏳ Aguardando pagamento…</p>
      {payment.pix_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`data:image/png;base64,${payment.pix_image}`} alt="QR Code Pix" className="size-56 rounded-xl bg-white p-2" />
      ) : (
        mode !== "simulado" && <p className="text-sm text-muted">O Pix está disponível pelo link abaixo.</p>
      )}
      {payment.pix_payload && (
        <button
          className="btn w-full"
          onClick={async () => {
            await navigator.clipboard.writeText(payment.pix_payload!);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "Copiado ✅" : "Copiar Pix copia e cola"}
        </button>
      )}
      {payment.invoice_url && (
        <a href={payment.invoice_url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
          Pagar com cartão, boleto ou Pix ↗
        </a>
      )}
      {mode === "simulado" && (
        <button
          className="btn w-full"
          disabled={pending}
          onClick={() => start(async () => toast((await simulatePayAction(payment.id)).message ?? ""))}
        >
          🧪 Simular pagamento (só em testes)
        </button>
      )}
      <p className="text-xs text-muted">
        {payment.due_date ? `Vence em ${payment.due_date.split("-").reverse().join("/")} · ` : ""}processado pelo Asaas
        {mode === "sandbox" ? " (ambiente de testes)" : ""}
      </p>
    </section>
  );
}

export function CancelButton({ subscriptionId }: { subscriptionId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  if (!confirm)
    return (
      <button className="self-start text-sm text-muted underline" onClick={() => setConfirm(true)}>
        Cancelar assinatura
      </button>
    );
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      Cancelar? Você continua com acesso até o fim do período pago.
      <button className="btn py-1 text-bad" disabled={pending} onClick={() => start(async () => toast((await cancelAction(subscriptionId)).message ?? ""))}>
        Sim, cancelar
      </button>
      <button className="underline" onClick={() => setConfirm(false)}>
        Não
      </button>
    </div>
  );
}
