"use client";

import { useEffect, useState } from "react";
import { A11Y_KEY, DEFAULT_PREFS, parsePrefs, prefsToAttrs, type A11yPrefs, type FontSize, type Theme } from "@/lib/a11y";

const THEMES: [Theme, string][] = [
  ["sistema", "Automático"],
  ["claro", "Claro"],
  ["escuro", "Escuro"],
];
import { SpeakButton } from "@/components/speak-button";

function apply(p: A11yPrefs) {
  const h = document.documentElement;
  for (const [k, v] of Object.entries(prefsToAttrs(p))) {
    if (v) h.setAttribute(k, v);
    else h.removeAttribute(k);
  }
}

export function A11yPanel() {
  const [p, setP] = useState<A11yPrefs>(DEFAULT_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Lê o que está salvo no aparelho (não existe no servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setP(parsePrefs(localStorage.getItem(A11Y_KEY)));
    setLoaded(true);
  }, []);

  function update(patch: Partial<A11yPrefs>) {
    const next = { ...p, ...patch };
    setP(next);
    apply(next);
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(next));
    } catch {}
  }

  const sizes: [FontSize, string][] = [
    ["normal", "A"],
    ["grande", "A+"],
    ["maior", "A++"],
  ];

  const toggles: [keyof A11yPrefs, string, string][] = [
    ["contraste", "Alto contraste", "Cores mais fortes e bordas marcadas."],
    ["leituraFacil", "Leitura mais fácil", "Letra feita para baixa visão e dislexia, com mais espaço entre letras e linhas."],
    ["menosMovimento", "Menos movimento", "Tira animações e transições."],
  ];

  return (
    <section className="paper-card flex flex-col gap-5" aria-label="Preferências" aria-busy={!loaded}>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-lg font-bold">Tamanho da letra</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tamanho da letra">
          {sizes.map(([v, label], i) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={p.fonte === v}
              aria-label={["Normal", "Grande", "Maior"][i]}
              onClick={() => update({ fonte: v })}
              className={`rounded-xl border-2 py-3 font-bold ${p.fonte === v ? "border-[var(--ink)] text-ink" : "border-[var(--rule)]"}`}
              style={{ fontSize: `${1 + i * 0.35}rem` }}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-lg font-bold">Tema</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tema">
          {THEMES.map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={p.tema === v}
              onClick={() => update({ tema: v })}
              className={`rounded-xl border-2 py-3 font-bold ${p.tema === v ? "border-[var(--ink)] text-ink" : "border-[var(--rule)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {toggles.map(([key, label, hint]) => (
        <label key={key} className="flex items-start justify-between gap-4">
          <span>
            <b className="text-lg">{label}</b>
            <span className="block text-sm text-muted">{hint}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="mt-1 size-7 shrink-0 accent-[var(--ink)]"
            checked={p[key] as boolean}
            onChange={(e) => update({ [key]: e.target.checked })}
          />
        </label>
      ))}

      <fieldset className="flex flex-col gap-2">
        <legend className="text-lg font-bold">Velocidade da voz (🔊 Ouvir)</legend>
        <input
          type="range"
          min={0.7}
          max={1.3}
          step={0.1}
          value={p.vozVelocidade}
          onChange={(e) => update({ vozVelocidade: Number(e.target.value) })}
          aria-valuetext={p.vozVelocidade < 0.95 ? "mais devagar" : p.vozVelocidade > 1.05 ? "mais rápido" : "normal"}
          className="accent-[var(--ink)]"
        />
        <div className="flex items-center justify-between text-sm text-muted">
          <span>mais devagar</span>
          <SpeakButton text="Olá! Assim fica a leitura em voz alta das suas questões e dos seus cards." label="Testar" />
          <span>mais rápido</span>
        </div>
      </fieldset>

      <button type="button" className="self-start text-sm text-muted underline" onClick={() => update(DEFAULT_PREFS)}>
        Voltar ao padrão
      </button>
    </section>
  );
}
