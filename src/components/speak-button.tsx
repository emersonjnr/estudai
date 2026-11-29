"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { A11Y_KEY, parsePrefs } from "@/lib/a11y";

const subscribeNoop = () => () => {};

/**
 * "🔊 Ouvir": lê o texto com a voz do próprio aparelho (Web Speech API).
 * Grátis, sem IA e sem internet. Some sozinho se o navegador não suporta.
 */
export function SpeakButton({ text, label = "Ouvir", className = "" }: { text: string; label?: string; className?: string }) {
  const supported = useSyncExternalStore(
    subscribeNoop,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!supported) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = parsePrefs(localStorage.getItem(A11Y_KEY)).vozVelocidade;
    const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith("pt-br")) ?? synth.getVoices().find((v) => v.lang?.startsWith("pt"));
    if (voice) u.voice = voice;
    u.onend = u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      aria-label={speaking ? "Parar a leitura em voz alta" : `${label} em voz alta`}
      className={`rounded-lg border-2 border-[var(--rule)] px-2 py-1 text-sm font-semibold ${className}`}
    >
      <span aria-hidden>{speaking ? "⏹" : "🔊"}</span> {speaking ? "Parar" : label}
    </button>
  );
}
