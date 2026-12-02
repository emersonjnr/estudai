"use client";

import { LessonFigure } from "@/components/lesson-figure";
import type { Figure } from "@/domain/figure";

/** A IA às vezes numera o título ("2. Data Warehouse"); a tela já numera. */
const semNumero = (t: string) => t.replace(/^\s*(parte\s*)?\d+\s*[.)\-–:]\s*/i, "");
import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, GraduationCap, PlayCircle, X } from "lucide-react";
import { generateLesson } from "./lesson-actions";
import { QuestionsButton } from "./questions-button";
import type { Lesson } from "@/lib/data/primers";

const LETTERS = "ABCD";

/** Texto da aula: parágrafos separados por linha em branco; linhas com "- " viram lista. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block, i) => {
          const lines = block.split("\n");
          if (lines.every((l) => /^\s*[-•]\s+/.test(l)))
            return (
              <ul key={i} className="list-disc pl-5">
                {lines.map((l, k) => (
                  <li key={k}>{l.replace(/^\s*[-•]\s+/, "")}</li>
                ))}
              </ul>
            );
          return (
            <p key={i} className="whitespace-pre-line">
              {block}
            </p>
          );
        })}
    </>
  );
}

function Check1({ c }: { c: Lesson["partes"][number]["checagem"] }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-2 rounded-xl border-2 border-dashed border-[var(--rule)] p-3">
      <p className="font-bold">✔️ Checagem: {c.pergunta}</p>
      <div className="flex flex-col gap-1.5">
        {c.alternativas.map((a, i) => {
          const state =
            picked == null
              ? ""
              : i === c.correta
                ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)]"
                : i === picked
                  ? "border-[var(--bad)]"
                  : "opacity-60";
          return (
            <button
              key={i}
              type="button"
              disabled={picked != null}
              onClick={() => setPicked(i)}
              className={`flex items-start gap-2 rounded-lg border-2 border-[var(--rule)] px-3 py-2 text-left text-sm ${state}`}
            >
              <b>{LETTERS[i]})</b> <span className="flex-1">{a}</span>
              {picked != null && i === c.correta && <Check aria-label="certa" className="size-4 text-good" />}
              {picked === i && i !== c.correta && <X aria-label="errada" className="size-4 text-bad" />}
            </button>
          );
        })}
      </div>
      {picked != null && (
        <p className="text-sm">
          <b className={picked === c.correta ? "text-good" : "text-bad"}>{picked === c.correta ? "Isso!" : "Quase."}</b> {c.porque}
        </p>
      )}
    </div>
  );
}

/**
 * Aula guiada (assunto novo e denso): partes uma de cada vez, cada uma com checagem; depois "como cai", pegadinhas,
 * resumo e as questões. `highlight`: veio da Jornada.
 */
export function LessonCard({
  userTopicId,
  topicId,
  title,
  initial,
  grounded: initialGrounded,
  highlight,
}: {
  userTopicId: string;
  topicId: string | null;
  title: string;
  initial: Lesson | null;
  grounded: boolean;
  highlight: boolean;
}) {
  const [lesson, setLesson] = useState(initial);
  const [grounded, setGrounded] = useState(initialGrounded);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} aula`)}`;

  if (!lesson)
    return (
      <section className="paper-card flex flex-col gap-2">
        <p className="font-bold">
          <GraduationCap aria-hidden className="mr-1 inline size-5" /> Quer uma aula completa deste assunto (30–40 min)?
        </p>
        <p className="text-sm text-muted">Explicação em partes, com exemplos, perguntas de checagem, como a banca cobra e as pegadinhas.</p>
        <button
          type="button"
          className="btn self-start"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await generateLesson(userTopicId);
              if (r.ok) {
                setLesson(r.lesson);
                setGrounded(r.grounded);
              } else setMsg(r.message);
            })
          }
        >
          {pending ? "Preparando a aula… (só na primeira vez demora até 1 minuto)" : "Ver a aula guiada"}
        </button>
        {msg && <p className="note-err text-sm">{msg}</p>}
      </section>
    );

  const parts = lesson.partes;
  const end = step >= parts.length;
  const part = parts[Math.min(step, parts.length - 1)];
  // Figura desta parte (desenhada pelo código a partir da descrição; ver src/domain/figure.ts).
  const figure = end ? undefined : (lesson as Lesson & { figuras?: Figure[] }).figuras?.find((x) => x.parte === step);

  return (
    <section className={`paper-card flex flex-col gap-4 ${highlight ? "ring-2 ring-[var(--marker)]" : ""}`} aria-labelledby="aula-t">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--marker)_22%,transparent)]">
          <GraduationCap aria-hidden className="size-5" />
        </span>
        <div>
          <p className="eyebrow text-ink">Aula guiada · 30–40 min</p>
          <h2 id="aula-t" className="text-lg font-bold">
            {lesson.objetivo}
          </h2>
          <p className="text-sm text-muted">Leia com calma, responda a checagem de cada parte e só depois vá para as questões.</p>
        </div>
      </div>

      <ol className="flex flex-wrap gap-1.5" aria-label="Partes da aula">
        {[...parts.map((p) => semNumero(p.titulo)), "Revisão"].map((t, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={step === i ? "step" : undefined}
              className={`rounded-full px-3 py-1 text-xs font-bold ${step === i ? "bg-[var(--ink)] text-[var(--paper)]" : i < step ? "bg-soft" : "border border-[var(--rule)]"}`}
            >
              {i + 1}. {t.length > 28 ? `${t.slice(0, 26)}…` : t}
            </button>
          </li>
        ))}
      </ol>

      {!end ? (
        <article className="flex flex-col gap-3 leading-relaxed">
          <h3 className="text-xl font-bold">
            Parte {step + 1} de {parts.length} · {semNumero(part.titulo)}
          </h3>
          <Rich text={part.texto} />
          {figure && <LessonFigure figure={figure} />}
          {part.exemplo.trim() && (
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-xs font-bold text-muted">EXEMPLO</p>
              <pre className="font-mono text-sm whitespace-pre-wrap">{part.exemplo}</pre>
            </div>
          )}
          <Check1 key={step} c={part.checagem} />
        </article>
      ) : (
        <article className="flex flex-col gap-3">
          {lesson.comoCai.length > 0 && (
            <div>
              <h3 className="font-bold">Como já caiu em prova</h3>
              <ul className="mt-1 flex flex-col gap-2">
                {lesson.comoCai.map((c, i) => (
                  <li key={i} className="rounded-lg bg-soft px-3 py-2 text-sm">
                    {c.resumo} <b>Dica:</b> {c.dica}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-lg bg-[color-mix(in_srgb,var(--marker)_18%,transparent)] px-3 py-2 text-sm">
            <b>Pegadinhas</b>
            <ul className="mt-1 list-disc pl-5">
              {lesson.pegadinhas.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold">Para revisar</h3>
            <ul className="mt-1 list-disc pl-5">
              {lesson.resumoFinal.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted">
            {grounded
              ? "Aula feita a partir do material de referência do assunto."
              : "Aula introdutória: confira os detalhes no material do assunto."}{" "}
            Para ir além: {lesson.paraAprofundar}{" "}
            <a href={video} target="_blank" rel="noopener noreferrer" className="text-ink underline">
              <PlayCircle aria-hidden className="inline size-3.5" /> videoaulas ↗
            </a>
          </p>
          <QuestionsButton userTopicId={userTopicId} topicId={topicId} />
        </article>
      )}

      <div className="flex justify-between gap-2">
        <button type="button" className="btn text-sm" disabled={step === 0} onClick={() => setStep(step - 1)}>
          <ArrowLeft aria-hidden className="size-4" /> Anterior
        </button>
        {!end && (
          <button type="button" className="btn-primary text-sm" onClick={() => setStep(step + 1)}>
            {step === parts.length - 1 ? "Revisão final" : "Próxima parte"} <ArrowRight aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </section>
  );
}
