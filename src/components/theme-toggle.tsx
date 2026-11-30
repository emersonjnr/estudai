"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { A11Y_KEY, parsePrefs, prefsToAttrs } from "@/lib/a11y";

/** Alterna claro/escuro e guarda no aparelho, junto das preferências de acessibilidade. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const h = document.documentElement;
    const forced = h.getAttribute("data-tema");
    // Estado real só existe no navegador (tema forçado ou o do sistema).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(forced ? forced === "escuro" : window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    let prefs = parsePrefs(null);
    try {
      prefs = parsePrefs(localStorage.getItem(A11Y_KEY));
    } catch {}
    prefs = { ...prefs, tema: next ? "escuro" : "claro" };
    const v = prefsToAttrs(prefs)["data-tema"];
    if (v) document.documentElement.setAttribute("data-tema", v);
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(prefs));
    } catch {}
  }

  const Icon = dark ? Sun : Moon;
  const label = dark ? "Modo claro" : "Modo escuro";
  return (
    <button type="button" onClick={toggle} aria-pressed={dark} title={label} className="nav-link w-full">
      <Icon aria-hidden className="size-5 shrink-0" />
      {!compact && <span>{label}</span>}
      {compact && <span className="sr-only">{label}</span>}
    </button>
  );
}
