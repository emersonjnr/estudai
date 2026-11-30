"use client";

import { useEffect, useState } from "react";

/** Início do dia da prova no horário de Brasília (a hora exata da prova varia; contamos até o dia). */
export function examStart(dateISO: string): number {
  return new Date(`${dateISO}T00:00:00-03:00`).getTime();
}

export function splitDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

/** Contagem regressiva até o dia da prova, em caixas. Antes de montar no navegador mostra só os dias (sem "piscar"). */
export function Countdown({ date, initialNow }: { date: string; initialNow: number }) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    // Alinha com o relógio do aparelho logo que monta e depois a cada segundo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, []);
  const left = examStart(date) - now;
  const br = date.split("-").reverse().join("/");
  if (left <= 0) {
    return (
      <div className="text-right">
        <p className="eyebrow hero-muted">Prova em {br}</p>
        <p className="mt-1 text-2xl font-extrabold">{left > -86_400_000 ? "É hoje! Boa prova 🍀" : "Prova realizada ✓"}</p>
      </div>
    );
  }
  const t = splitDuration(left);
  const boxes: [number, string][] = [
    [t.d, t.d === 1 ? "dia" : "dias"],
    [t.h, "h"],
    [t.m, "min"],
    [t.s, "s"],
  ];
  return (
    <div className="flex flex-col gap-2 md:items-end">
      <p className="eyebrow hero-muted">Prova em {br}</p>
      <div className="flex gap-1.5" role="timer" aria-label={`Faltam ${t.d} dias e ${t.h} horas para a prova`}>
        {boxes.map(([v, l]) => (
          <span key={l} className="flex min-w-14 flex-col items-center rounded-xl bg-[#d92d20] px-2 py-1.5 text-white shadow-lg">
            <span className="text-2xl leading-none font-extrabold tabular-nums sm:text-3xl" aria-hidden>
              {String(v).padStart(2, "0")}
            </span>
            <span className="text-[0.65rem] font-bold tracking-wider uppercase" aria-hidden>
              {l}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
