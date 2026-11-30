"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { reviewPastQuestion } from "./actions";
import { useToast } from "@/components/toast";

const L = "ABCDE";

export interface PastReviewItem {
  id: string;
  exam: string;
  number: number;
  stem: string;
  options: string[];
  correct: number | null;
  source: string | null;
  confidence: number | null;
  explanation: string | null;
  /** Segunda opinião automática (outro modelo, às cegas). */
  check?: { letra: string | null; confianca: number | null; concorda: boolean; problema: string | null; depende_de_imagem: boolean | null } | null;
}

export function ReviewPast({ items }: { items: PastReviewItem[] }) {
  if (!items.length) return <p className="paper-card text-sm text-muted">Nada esperando revisão. 🎉</p>;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((it) => (
        <Item key={it.id} it={it} />
      ))}
    </ul>
  );
}

function Item({ it }: { it: PastReviewItem }) {
  const [choice, setChoice] = useState<number | null>(it.correct);
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();
  const act = (decision: "aprovar" | "rejeitar") =>
    start(async () => {
      const r = await reviewPastQuestion(it.id, decision, choice);
      if (!r.ok) return toast(r.message);
      setDone(decision === "aprovar" ? "✓ Aprovada" : "Rejeitada");
      router.refresh();
    });

  return (
    <li className="paper-card flex flex-col gap-3">
      <p className="text-xs text-muted">
        {it.exam} · questão {it.number} ·{" "}
        {it.source === "ia"
          ? `resposta da IA (confiança ${Math.round((it.confidence ?? 0) * 100)}%)`
          : it.source === "gabarito"
            ? "gabarito oficial (questão incompleta?)"
            : "sem resposta"}
      </p>
      <p className="whitespace-pre-line">{it.stem.length > 1800 ? `${it.stem.slice(0, 1800)}…` : it.stem}</p>
      <ol className="flex flex-col gap-1" role="radiogroup" aria-label="Alternativa correta">
        {it.options.map((o, k) => (
          <li key={k}>
            <button
              type="button"
              role="radio"
              aria-checked={choice === k}
              onClick={() => setChoice(k)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${choice === k ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)] font-semibold" : "border-[var(--rule)]"}`}
            >
              {L[k]}) {o}
            </button>
          </li>
        ))}
      </ol>
      {it.explanation && <p className="rounded-lg bg-soft p-2 text-sm whitespace-pre-line">{it.explanation}</p>}
      {it.check && (
        <p className={`rounded-lg p-2 text-sm ${it.check.concorda ? "bg-soft" : "note-err"}`}>
          <b>Segunda opinião (outra IA):</b> {it.check.letra ?? "?"}
          {it.check.confianca != null ? ` (confiança ${Math.round(it.check.confianca * 100)}%)` : ""} — {it.check.concorda ? "concorda" : "DISCORDA"}
          {it.check.depende_de_imagem ? " · depende de imagem/destaque" : ""}
          {it.check.problema ? ` · ${it.check.problema}` : ""}
        </p>
      )}
      {done ? (
        <p className="font-bold">{done}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary px-4 py-2 text-sm" disabled={pending || choice == null} onClick={() => act("aprovar")}>
            Aprovar com a {choice != null ? L[choice] : "?"}
          </button>
          <button className="btn border-[var(--bad)] px-4 py-2 text-sm text-bad" disabled={pending} onClick={() => act("rejeitar")}>
            Rejeitar (incompleta/errada)
          </button>
        </div>
      )}
    </li>
  );
}
