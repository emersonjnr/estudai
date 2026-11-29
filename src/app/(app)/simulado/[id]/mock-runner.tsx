"use client";

import { useEffect, useState, useTransition } from "react";
import { answerAction, finishAction } from "../actions";
import { useToast } from "@/components/toast";
import { SpeakButton } from "@/components/speak-button";

interface Item {
  position: number;
  part: string;
  stem: string;
  options: string[];
  chosen: number | null;
}
const LETTERS = ["A", "B", "C", "D", "E"];

export function MockRunner({ mockId, endsAt, items }: { mockId: string; endsAt: number; items: Item[] }) {
  const [answers, setAnswers] = useState<Record<number, number | null>>(() => Object.fromEntries(items.map((i) => [i.position, i.chosen])));
  const [cur, setCur] = useState(() => items.find((i) => i.chosen == null)?.position ?? 1);
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();

  const left = Math.max(0, Math.round((endsAt - now) / 1000));
  useEffect(() => {
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, []);
  useEffect(() => {
    if (left === 0) start(async () => void (await finishAction(mockId)));
  }, [left, mockId]);

  const item = items.find((i) => i.position === cur)!;
  const answered = Object.values(answers).filter((v) => v != null).length;

  function choose(k: number) {
    const value = answers[cur] === k ? null : k; // tocar de novo desmarca
    setAnswers((a) => ({ ...a, [cur]: value }));
    start(async () => {
      const r = await answerAction(mockId, cur, value);
      if (!r.ok) toast(r.message);
    });
  }

  const hh = Math.floor(left / 3600);
  const mm = Math.floor((left % 3600) / 60);
  const ss = left % 60;

  return (
    <section className="flex flex-col gap-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-xl bg-[var(--card)] p-3 shadow">
        <span className="text-sm">
          {answered}/{items.length} respondidas
        </span>
        <span className={`font-mono text-lg font-bold ${left < 300 ? "text-bad" : ""}`} aria-live="off" aria-label={`Tempo restante: ${hh ? hh + " horas e " : ""}${mm} minutos`} role="timer">
          ⏱ {hh ? `${hh}:` : ""}
          {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </span>
      </div>

      <article className="paper-card flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase text-muted">
          Questão {cur} de {items.length} · {item.part}
        </span>
        <p className="whitespace-pre-wrap text-lg leading-snug">{item.stem}</p>
        <SpeakButton
          key={cur}
          className="self-start"
          text={`Questão ${cur}. ${item.stem}. ${item.options.map((o, k) => `Alternativa ${LETTERS[k]}: ${o}`).join(". ")}`}
        />
        <div className="flex flex-col gap-2">
          {item.options.map((o, k) => (
            <button
              key={k}
              onClick={() => choose(k)}
              aria-pressed={answers[cur] === k}
              className={`rounded-xl border-2 p-3 text-left ${answers[cur] === k ? "border-[var(--ink)] bg-[color-mix(in_srgb,var(--ink)_12%,transparent)]" : "border-[var(--rule)]"}`}
            >
              <b>{LETTERS[k]})</b> {o}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn flex-1" disabled={cur === 1} onClick={() => setCur(cur - 1)}>
            ← Anterior
          </button>
          <button className="btn flex-1" disabled={cur === items.length} onClick={() => setCur(cur + 1)}>
            Próxima →
          </button>
        </div>
      </article>

      <nav aria-label="Ir para a questão" className="grid grid-cols-8 gap-1">
        {items.map((i) => (
          <button
            key={i.position}
            onClick={() => setCur(i.position)}
            aria-current={i.position === cur ? "true" : undefined}
            aria-label={`Questão ${i.position}${answers[i.position] != null ? ", respondida" : ", em branco"}`}
            className={`rounded-lg py-1 text-sm font-bold ${i.position === cur ? "ring-2 ring-[var(--ink)]" : ""} ${answers[i.position] != null ? "bg-[var(--ink)] text-white" : "bg-[var(--rule)]"}`}
          >
            {i.position}
          </button>
        ))}
      </nav>

      {!confirm ? (
        <button className="btn-primary" onClick={() => setConfirm(true)}>
          Entregar simulado
        </button>
      ) : (
        <div className="paper-card flex flex-col gap-2 text-center">
          <p>
            {answered < items.length
              ? `Você deixou ${items.length - answered} em branco. Entregar mesmo assim?`
              : "Entregar e ver sua nota?"}
          </p>
          <div className="flex gap-2">
            <button className="btn-primary flex-1" disabled={pending} onClick={() => start(async () => void (await finishAction(mockId)))}>
              {pending ? "Corrigindo…" : "Sim, entregar"}
            </button>
            <button className="btn flex-1" onClick={() => setConfirm(false)}>
              Voltar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
