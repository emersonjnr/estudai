"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { createCard, deleteCard } from "@/lib/data/actions";
import type { Card } from "@/lib/data/types";
import { useToast } from "@/components/toast";
import { TURN_INTO_CARD } from "./notes-editor";

type CardView = Card & { level: number };
const LETTERS = ["A", "B", "C", "D", "E"];

function Dots({ level }: { level: number }) {
  return (
    <span aria-label={`nível ${level} de 5`} className="inline-flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={`inline-block size-2 rounded-full ${i < level ? "bg-[var(--good)]" : "bg-[var(--rule)]"}`} />
      ))}
    </span>
  );
}

const nextReview = (iso: string) => {
  const d = new Date(iso);
  if (d <= new Date()) return "para revisar hoje";
  return `próxima revisão ${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" })}`;
};

export function CardsPanel({ topicId, cards }: { topicId: string; cards: CardView[] }) {
  const [adding, setAdding] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();

  useEffect(() => {
    const onTurn = (e: Event) => {
      setPrefill((e as CustomEvent<string>).detail);
      setAdding(true);
      setTimeout(() => document.getElementById("card-q")?.focus(), 50);
    };
    window.addEventListener(TURN_INTO_CARD, onTurn);
    return () => window.removeEventListener(TURN_INTO_CARD, onTurn);
  }, []);

  return (
    <section className="paper-card flex flex-col gap-3" aria-labelledby="cards-t">
      <div className="flex items-center justify-between">
        <h2 id="cards-t" className="text-lg font-bold">
          🃏 Cards de fixação ({cards.length})
        </h2>
        {cards.length > 0 && (
          <Link href={`/treinar?assunto=${topicId}`} className="btn py-1 text-sm">
            Treinar este assunto
          </Link>
        )}
      </div>
      <p className="text-sm text-muted">
        <b>Reconhecer x lembrar:</b> a prova é de múltipla escolha, mas o card em que você <i>escreve</i> a resposta fixa mais. Use os dois.
      </p>

      <ul className="flex flex-col gap-2">
        {cards.map((c) => (
          <li key={c.id} className="flex items-start gap-3 rounded-xl border-2 border-[var(--rule)] p-3">
            <span className="text-xl" aria-hidden>
              {c.type === "mc" ? "🔘" : "✍️"}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-semibold">{c.question}</span>
              {c.type === "flash" ? (
                <span className="text-sm text-muted">{c.answer}</span>
              ) : (
                <span className="text-sm text-muted">
                  Certa: {LETTERS[c.correct_index ?? 0]}) {c.options?.[c.correct_index ?? 0]}
                </span>
              )}
              <span className="flex items-center gap-2 text-xs text-muted">
                <Dots level={c.level} /> {nextReview(c.due)}
              </span>
            </div>
            <button
              aria-label="Apagar card"
              className="text-muted"
              disabled={pending}
              onClick={() => start(async () => void ((await deleteCard(c.id, topicId)).ok || toast("Não consegui apagar.")))}
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>

      {adding ? (
        <NewCardForm
          key={prefill}
          topicId={topicId}
          prefillAnswer={prefill}
          onDone={() => {
            setAdding(false);
            setPrefill("");
          }}
        />
      ) : (
        <button className="btn" onClick={() => setAdding(true)}>
          + Criar card
        </button>
      )}
    </section>
  );
}

function NewCardForm({ topicId, prefillAnswer, onDone }: { topicId: string; prefillAnswer: string; onDone: () => void }) {
  const [type, setType] = useState<"flash" | "mc">("flash");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(prefillAnswer);
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState<number | null>(null);
  const [explanation, setExplanation] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const filled = options.map((o) => o.trim());
      const r =
        type === "flash"
          ? await createCard({ type, topicId, question, answer })
          : await createCard({
              type,
              topicId,
              question,
              options: filled.filter(Boolean),
              correctIndex: correct == null ? -1 : filled.slice(0, correct + 1).filter(Boolean).length - 1,
              explanation,
            });
      toast(r.message ?? "");
      if (r.ok) onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border-2 border-[var(--ink)] p-3">
      <div role="radiogroup" aria-label="Tipo de card" className="grid grid-cols-2 gap-2">
        {(
          [
            ["flash", "✍️ Pergunta e resposta"],
            ["mc", "🔘 Múltipla escolha"],
          ] as const
        ).map(([t, label]) => (
          <button
            type="button"
            key={t}
            role="radio"
            aria-checked={type === t}
            onClick={() => setType(t)}
            className={`rounded-xl border-2 p-2 text-sm font-semibold ${type === t ? "border-[var(--ink)]" : "border-[var(--rule)]"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1 font-semibold">
        Pergunta
        <textarea id="card-q" className="field text-base" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} required />
      </label>
      {type === "flash" ? (
        <label className="flex flex-col gap-1 font-semibold">
          Resposta
          <textarea className="field text-base" rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} required />
        </label>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="font-semibold">Alternativas (marque a certa)</legend>
          {options.map((o, i) => (
            <label key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct"
                className="size-5"
                checked={correct === i}
                onChange={() => setCorrect(i)}
                aria-label={`Alternativa ${LETTERS[i]} é a certa`}
              />
              <span className="font-bold">{LETTERS[i]})</span>
              <input
                className="field min-w-0 flex-1 py-2 text-base"
                value={o}
                onChange={(e) => setOptions((prev) => prev.map((x, k) => (k === i ? e.target.value : x)))}
              />
            </label>
          ))}
          {options.length < 5 && (
            <button type="button" className="self-start text-sm text-ink underline" onClick={() => setOptions([...options, ""])}>
              + alternativa E
            </button>
          )}
          <label className="flex flex-col gap-1 font-semibold">
            Explicação (opcional)
            <textarea className="field text-base" rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
          </label>
        </fieldset>
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1" disabled={pending}>
          {pending ? "Salvando…" : "Salvar card"}
        </button>
        <button type="button" className="btn" onClick={onDone}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
