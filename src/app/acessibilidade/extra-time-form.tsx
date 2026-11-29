"use client";

import { useState, useTransition } from "react";
import { saveExtraTime } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

const OPTIONS: [number, string][] = [
  [0, "Sem tempo adicional"],
  [30, "30 minutos"],
  [60, "1 hora"],
  [90, "1 hora e meia"],
  [120, "2 horas"],
];

/** Tempo adicional no simulado (para quem tem esse direito no edital, como pessoas com deficiência). */
export function ExtraTimeForm({ current }: { current: number }) {
  const [value, setValue] = useState(current);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <section className="paper-card flex flex-col gap-2">
      <h2 className="text-lg font-bold">Tempo adicional no simulado</h2>
      <p className="text-sm text-muted">
        Se o seu edital garante tempo adicional na prova (por exemplo, para pessoas com deficiência), o simulado usa o mesmo tempo
        extra. Confira no seu edital quanto tempo vale para você.
      </p>
      <label className="flex flex-col gap-1 font-semibold">
        Tempo a mais
        <select className="field" value={value} onChange={(e) => setValue(Number(e.target.value))}>
          {OPTIONS.map(([m, label]) => (
            <option key={m} value={m}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        className="btn self-start"
        disabled={pending || value === current}
        onClick={() => start(async () => toast((await saveExtraTime(value)).message ?? ""))}
      >
        Salvar
      </button>
    </section>
  );
}
