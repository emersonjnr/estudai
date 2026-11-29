"use client";

import { useTransition } from "react";
import { startMockAction } from "./actions";
import { useToast } from "@/components/toast";

export function StartMockButton() {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <div className="paper-card flex flex-col gap-2">
      <p className="text-sm">
        Separe um tempo sem interrupções, como no dia da prova. O cronômetro começa quando você tocar no botão.
      </p>
      <button
        className="btn-primary"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await startMockAction();
            if (r && !r.ok) toast(r.message);
          })
        }
      >
        {pending ? "Montando sua prova…" : "Começar simulado"}
      </button>
    </div>
  );
}
