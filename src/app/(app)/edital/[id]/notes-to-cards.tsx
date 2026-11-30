"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { sugerirCardsDoCaderno, type SuggestedCard } from "@/lib/data/ai-actions";
import { createCard } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

const LETTERS = ["A", "B", "C", "D", "E"];

/** IA+: lê SÓ o caderno, sugere cards; a pessoa marca o que quer guardar. */
export function NotesToCards({ topicId }: { topicId: string }) {
  const [cards, setCards] = useState<SuggestedCard[] | null>(null);
  const [keep, setKeep] = useState<boolean[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ text: string; upgrade?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();

  function suggest() {
    start(async () => {
      const r = await sugerirCardsDoCaderno(topicId);
      if (!r.ok) return setMsg({ text: r.message, upgrade: r.upgrade });
      setMsg(null);
      setCards(r.cards);
      setKeep(r.cards.map(() => true));
      setWarnings(r.warnings);
    });
  }

  function save() {
    start(async () => {
      let saved = 0;
      for (const [i, c] of (cards ?? []).entries()) {
        if (!keep[i]) continue;
        const r =
          c.type === "flash"
            ? await createCard({ type: "flash", topicId, question: c.question, answer: c.answer ?? "" })
            : await createCard({
                type: "mc",
                topicId,
                question: c.question,
                options: c.options ?? [],
                correctIndex: c.correctIndex ?? 0,
                explanation: c.explanation,
              });
        if (r.ok) saved++;
      }
      toast(`${saved} card${saved === 1 ? "" : "s"} guardado${saved === 1 ? "" : "s"}! 🃏`);
      setCards(null);
    });
  }

  if (!cards)
    return (
      <div className="flex flex-col gap-2">
        <button className="btn" disabled={pending} onClick={suggest}>
          {pending ? "Lendo seu caderno…" : "✨ Transformar meu caderno em cards (IA+)"}
        </button>
        {msg && (
          <p className="note-err text-sm">
            {msg.text}{" "}
            {msg.upgrade && (
              <Link href="/assinatura" className="underline">
                Ver planos
              </Link>
            )}
          </p>
        )}
      </div>
    );

  return (
    <div className="flex flex-col gap-2 rounded-xl border-2 border-[var(--ink)] p-3">
      <p className="font-bold">A IA sugeriu {cards.length} cards a partir do SEU caderno. Marque os que quer guardar:</p>
      {warnings.length > 0 && <div className="note-err text-sm">⚠️ Confira no seu material: {warnings.join(" · ")}</div>}
      {cards.map((c, i) => (
        <label key={i} className="flex items-start gap-2 rounded-lg border-2 border-[var(--rule)] p-2 text-sm">
          <input type="checkbox" className="mt-1 size-5" checked={keep[i]} onChange={() => setKeep((k) => k.map((x, j) => (j === i ? !x : x)))} />
          <span>
            <b>
              {c.type === "mc" ? "🔘" : "✍️"} {c.question}
            </b>
            {c.type === "flash" ? (
              <span className="block text-muted">{c.answer}</span>
            ) : (
              <span className="block text-muted">
                Certa: {LETTERS[c.correctIndex ?? 0]}) {c.options?.[c.correctIndex ?? 0]}
              </span>
            )}
          </span>
        </label>
      ))}
      <div className="flex gap-2">
        <button className="btn-primary flex-1" disabled={pending || !keep.some(Boolean)} onClick={save}>
          {pending ? "Guardando…" : `Guardar ${keep.filter(Boolean).length}`}
        </button>
        <button className="btn" onClick={() => setCards(null)}>
          Descartar
        </button>
      </div>
    </div>
  );
}
