"use client";

import { useActionState, useTransition } from "react";
import { grantAccess, revokeAccess, type AdminResult } from "../actions";
import { useToast } from "@/components/toast";

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10);

export function GrantForm() {
  const [state, action, pending] = useActionState<AdminResult | null, FormData>(grantAccess, null);
  return (
    <form action={action} className="paper-card flex flex-col gap-3">
      <label className="flex flex-col gap-1 font-semibold">
        E-mail da pessoa
        <input name="email" type="email" required className="field" placeholder="pessoa@exemplo.com" />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Plano
        <select name="plan" className="field" defaultValue="essencial_ia">
          <option value="essencial">Essencial</option>
          <option value="essencial_ia">Essencial + IA+</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Válido até
        <input name="until" type="date" required className="field" defaultValue={inDays(90)} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Observação (opcional)
        <input name="note" className="field" maxLength={200} placeholder="ex.: revisora de questões" />
      </label>
      <button className="btn-primary" disabled={pending}>
        {pending ? "Liberando…" : "Liberar acesso"}
      </button>
      {state && <p className={state.ok ? "note-ok" : "note-err"}>{state.message}</p>}
    </form>
  );
}

export function RevokeButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button className="btn py-1 text-sm text-bad" disabled={pending} onClick={() => start(async () => toast((await revokeAccess(id)).message ?? ""))}>
      Revogar
    </button>
  );
}
