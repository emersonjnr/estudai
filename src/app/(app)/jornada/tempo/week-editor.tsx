"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Minus, Plus } from "lucide-react";
import { saveWeek } from "@/lib/data/actions";
import { useToast } from "@/components/toast";
import { fmtMinutes } from "@/domain/plan";

const NAMES = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
/** Ordem de exibição e de "liga N dias": segunda primeiro, domingo por último. */
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const STEP = 15;

const MODELS: { name: string; text: string; week: number[] }[] = [
  { name: "Dias úteis", text: "Segunda a sexta e descansa no fim de semana.", week: [0, 120, 120, 120, 120, 120, 0] },
  { name: "Trabalho e estudo", text: "Pouco tempo na semana, mais no sábado e no domingo.", week: [210, 60, 60, 60, 60, 60, 210] },
  { name: "Um pouco todo dia", text: "Constância: uma hora por dia, sem pular nenhum.", week: [60, 60, 60, 60, 60, 60, 60] },
  { name: "Dedicação total", text: "Estuda como um turno: quatro horas por dia e uma folga.", week: [0, 240, 240, 240, 240, 240, 240] },
];

export function WeekEditor({ initial }: { initial: number[] }) {
  const [week, setWeek] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const total = week.reduce((a, b) => a + b, 0);
  const activeDays = week.filter((m) => m > 0).length;
  const set = (d: number, m: number) => setWeek(week.map((x, i) => (i === d ? Math.max(0, Math.min(720, m)) : x)));
  const lastUsed = Math.max(...week, 90);

  function setDays(n: number) {
    setWeek(week.map((m, d) => (ORDER.indexOf(d) < n ? m || lastUsed : 0)));
  }

  function save() {
    start(async () => {
      const r = await saveWeek(week);
      toast(r.message ?? "");
      if (r.ok) router.push("/jornada");
    });
  }

  return (
    <section className="paper-card flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Quanto tempo cabe de verdade na sua semana?</h2>
        <p className="text-muted">Escolha os dias e ajuste o tempo. Você pode mudar isso depois.</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">Comece por um modelo</legend>
        <p className="text-sm text-muted">Um toque preenche a semana. Depois, ajuste dia a dia como quiser.</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {MODELS.map((m) => {
            const on = m.week.every((x, i) => x === week[i]);
            return (
              <button
                key={m.name}
                type="button"
                aria-pressed={on}
                onClick={() => setWeek(m.week)}
                className={`rounded-xl border p-3 text-left ${on ? "border-[var(--ink)] bg-soft" : "border-[var(--rule)] bg-soft/60"}`}
              >
                <b className="block">{m.name}</b>
                <span className="block text-sm font-semibold text-muted">{fmtMinutes(m.week.reduce((a, b) => a + b, 0))} por semana</span>
                <span className="mt-1 block text-xs text-muted">{m.text}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">Quantos dias por semana?</legend>
        <div className="flex gap-2" role="radiogroup" aria-label="Dias por semana">
          {[3, 4, 5, 6, 7].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={activeDays === n}
              onClick={() => setDays(n)}
              className={`size-12 rounded-xl text-lg font-bold ${activeDays === n ? "bg-[var(--btn-dark)] text-white" : "bg-soft"}`}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">Ajuste dia a dia abaixo se a sua semana não for igual.</p>
      </fieldset>

      <div className="grid gap-2 md:grid-cols-2">
        {ORDER.map((d) => {
          const on = week[d] > 0;
          return (
            <div key={d} className={`flex items-center justify-between gap-3 rounded-xl p-3 ${on ? "bg-soft" : "bg-soft/50"}`}>
              <label className="flex items-center gap-3 font-semibold">
                <input
                  type="checkbox"
                  className="size-5 accent-[var(--ink)]"
                  checked={on}
                  onChange={(e) => set(d, e.target.checked ? lastUsed : 0)}
                />
                <span className={on ? "" : "text-muted"}>{NAMES[d]}</span>
              </label>
              {on ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-full bg-card shadow-sm"
                    onClick={() => set(d, week[d] - STEP)}
                    aria-label={`Menos 15 minutos na ${NAMES[d]}`}
                  >
                    <Minus aria-hidden className="size-4" />
                  </button>
                  <span className="min-w-20 text-center">
                    <b className="block">{fmtMinutes(week[d])}</b>
                    <span className="text-xs text-muted">por dia</span>
                  </span>
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-full bg-card shadow-sm"
                    onClick={() => set(d, week[d] + STEP)}
                    aria-label={`Mais 15 minutos na ${NAMES[d]}`}
                  >
                    <Plus aria-hidden className="size-4" />
                  </button>
                </div>
              ) : (
                <span className="text-sm text-muted">sem estudo</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-start gap-3 border-t border-[var(--rule)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Total: <b>{fmtMinutes(total)} por semana</b> em {activeDays} {activeDays === 1 ? "dia" : "dias"}.
        </p>
        <button type="button" className="btn-primary" onClick={save} disabled={pending || total === 0}>
          {pending ? "Salvando…" : "Salvar e refazer o plano"}
        </button>
      </div>
    </section>
  );
}
