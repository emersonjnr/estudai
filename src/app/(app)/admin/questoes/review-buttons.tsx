"use client";

import { useTransition } from "react";
import { reviewQuestion } from "../actions";
import { useToast } from "@/components/toast";

export function ReviewButtons({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const act = (d: "aprovada" | "rejeitada") =>
    start(async () => {
      const r = await reviewQuestion(id, d);
      if (!r.ok) toast(r.message);
    });
  return (
    <div className="grid grid-cols-2 gap-2">
      <button className="btn border-[var(--bad)] text-bad" disabled={pending} onClick={() => act("rejeitada")}>
        ✗ Rejeitar
      </button>
      <button className="btn-primary bg-[var(--good)]" disabled={pending} onClick={() => act("aprovada")}>
        ✓ Aprovar
      </button>
    </div>
  );
}
