"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { gradeCard } from "@/lib/data/actions";
import { useToast } from "@/components/toast";
import { AiHelp } from "./ai-help";
import { SpeakButton } from "@/components/speak-button";

export interface TrainCard {
  id: string;
  type: "mc" | "flash";
  question: string;
  answer: string | null;
  options: string[] | null;
  correctIndex: number | null;
  explanation: string | null;
  topic: string;
}

type Grade = "errei" | "quase" | "acertei";
const LETTERS = ["A", "B", "C", "D", "E"];

export function Trainer({ cards }: { cards: TrainCard[] }) {
  // Fila: card errado volta uma vez no fim da sessão (como no protótipo).
  const [queue, setQueue] = useState(cards);
  const [pos, setPos] = useState(0);
  const [repeated, setRepeated] = useState<Set<string>>(new Set());
  const [tally, setTally] = useState({ acertei: 0, quase: 0, errei: 0 });
  const [typed, setTyped] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();

  if (cards.length === 0)
    return (
      <section className="paper-card flex flex-col gap-3 text-center">
        <p className="text-4xl">🎉</p>
        <p className="text-lg font-bold">Nenhum card por aqui.</p>
        <p className="text-muted">Crie cards no caderno de cada assunto, em Meu Edital.</p>
        <Link href="/treinar" className="btn">
          Voltar
        </Link>
      </section>
    );

  if (pos >= queue.length) return <Summary tally={tally} />;

  const card = queue[pos];

  function grade(g: Grade) {
    start(async () => {
      const r = await gradeCard(card.id, g, card.type === "flash" ? typed : undefined);
      if (!r.ok) {
        toast("message" in r && r.message ? r.message : "Não consegui salvar este card. Seguimos e você tenta de novo depois.");
      }
      setTally((t) => ({ ...t, [g]: t[g] + 1 }));
      if (g === "errei" && !repeated.has(card.id)) {
        setQueue((q) => [...q, card]);
        setRepeated((s) => new Set(s).add(card.id));
      }
      setPos((p) => p + 1);
      setTyped("");
      setRevealed(false);
      setPicked(null);
    });
  }

  return (
    <section className="flex flex-col gap-4" aria-live="polite">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Card {pos + 1} de {queue.length}
        </span>
        <Link href="/treinar" className="underline">
          Sair
        </Link>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-[var(--rule)]"
        role="progressbar"
        aria-label="Progresso da sessão"
        aria-valuemin={0}
        aria-valuemax={queue.length}
        aria-valuenow={pos}
      >
        <div className="h-full bg-[var(--ink)] transition-all" style={{ width: `${(pos / queue.length) * 100}%` }} />
      </div>

      <article className="paper-card flex flex-col gap-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{card.topic}</span>
        <h2 className="text-xl font-bold leading-snug">{card.question}</h2>
        <SpeakButton
          key={card.id + pos}
          className="self-start"
          text={
            card.type === "mc" && card.options
              ? `${card.question}. ${card.options.map((o, i) => `Alternativa ${LETTERS[i]}: ${o}`).join(". ")}`
              : card.question
          }
        />

        {card.type === "mc" && card.options ? (
          <>
            <div className="flex flex-col gap-2">
              {card.options.map((o, i) => {
                const isRight = i === card.correctIndex;
                const show = picked != null;
                return (
                  <button
                    key={i}
                    disabled={show}
                    onClick={() => setPicked(i)}
                    className={`rounded-xl border-2 p-3 text-left ${
                      show && isRight
                        ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_15%,transparent)]"
                        : show && i === picked
                          ? "border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_15%,transparent)]"
                          : "border-[var(--rule)]"
                    }`}
                  >
                    <b>{LETTERS[i]})</b> {o} {show && isRight ? " ✅" : show && i === picked ? " ❌" : ""}
                  </button>
                );
              })}
            </div>
            {picked != null && (
              <>
                <p className={picked === card.correctIndex ? "note-ok" : "note-err"}>
                  {picked === card.correctIndex ? "Isso! Acertou. 💪" : `Quase lá: a certa é a ${LETTERS[card.correctIndex ?? 0]}.`}
                  {card.explanation && <span className="mt-1 block font-normal">{card.explanation}</span>}
                </p>
                <AiHelp key={card.id + pos} cardId={card.id} canCheck={false} />
                <button className="btn-primary" disabled={pending} onClick={() => grade(picked === card.correctIndex ? "acertei" : "errei")}>
                  Próximo
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {!revealed ? (
              <>
                <label className="flex flex-col gap-1 font-semibold">
                  Escreva o que você lembra
                  <textarea className="field text-base" rows={4} value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
                </label>
                <button className="btn-primary" onClick={() => setRevealed(true)}>
                  Ver resposta
                </button>
              </>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border-2 border-dashed border-[var(--rule)] p-3">
                    <span className="text-xs font-bold uppercase text-muted">Sua resposta</span>
                    <p className="whitespace-pre-wrap">{typed || <i className="text-muted">(em branco)</i>}</p>
                  </div>
                  <div className="rounded-xl border-2 border-[var(--good)] p-3">
                    <span className="text-xs font-bold uppercase text-good">Resposta certa</span>
                    <p className="whitespace-pre-wrap">{card.answer}</p>
                    <SpeakButton text={card.answer ?? ""} label="Ouvir resposta" className="mt-2" />
                  </div>
                </div>
                <AiHelp key={card.id + pos} cardId={card.id} typed={typed} canCheck />
                <p className="text-center font-semibold">Como foi?</p>
                <div className="grid grid-cols-3 gap-2">
                  <button className="btn border-[var(--bad)] text-bad" disabled={pending} onClick={() => grade("errei")}>
                    😬 Errei
                  </button>
                  <button className="btn border-[var(--muted)] text-[var(--text)]" disabled={pending} onClick={() => grade("quase")}>
                    🤏 Quase
                  </button>
                  <button className="btn border-[var(--good)] text-good" disabled={pending} onClick={() => grade("acertei")}>
                    🎯 Acertei
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </article>
    </section>
  );
}

function Summary({ tally }: { tally: { acertei: number; quase: number; errei: number } }) {
  const total = tally.acertei + tally.quase + tally.errei;
  const pct = total ? Math.round((tally.acertei / total) * 100) : 0;
  const msg =
    pct >= 80
      ? "Que memória! Esse conteúdo está ficando seu. 🏆"
      : pct >= 50
        ? "Bom treino! O que errou hoje volta amanhã, e é assim que fixa. 💪"
        : "Treino difícil é treino que funciona. Errar agora é o que faz acertar na prova. 🌱";
  return (
    <section className="paper-card flex flex-col gap-4 text-center">
      <h2 className="font-hand text-4xl text-ink">Sessão concluída!</h2>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <p className="text-3xl font-bold text-good">{tally.acertei}</p>
          <p className="text-sm">acertos</p>
        </div>
        <div>
          <p className="text-3xl font-bold">{tally.quase}</p>
          <p className="text-sm">quase</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-bad">{tally.errei}</p>
          <p className="text-sm">erros</p>
        </div>
      </div>
      <p className="text-lg">{msg}</p>
      <Link href="/" className="btn-primary">
        Voltar ao início
      </Link>
    </section>
  );
}
