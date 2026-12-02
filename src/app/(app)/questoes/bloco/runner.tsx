"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, NotebookPen, Scissors, Star, Type } from "lucide-react";
import { answerQuestion, logBlock, startBlock, toggleFavorite } from "../actions";
import { markCourseDone } from "../../base/actions";
import type { BlockQuestion } from "@/lib/data/questions";
import { pace } from "@/domain/question-block";
import { useToast } from "@/components/toast";
import { Ring } from "@/components/ring";
import { SpeakButton } from "@/components/speak-button";

type Answer = { chosen: number; correct: boolean; correctIndex: number; explanation: string | null };
const LETTERS = ["A", "B", "C", "D", "E"];
const SIZES = ["text-base", "text-lg", "text-xl"];
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Questão com campos extras das provas anteriores (texto de apoio, fonte e tipo de gabarito). */
export type RunnerQuestion = BlockQuestion & {
  supportText?: string | null;
  sourceLabel?: string;
  answerLabel?: string;
  /** Bloco misto: de onde vem a questão (corrige no lugar certo). Padrão: o modo do bloco. */
  origin?: "banco" | "provas";
};
type AnswerFn = (
  id: string,
  chosen: number,
) => Promise<{ ok: false; message: string } | { ok: true; correct: boolean; correctIndex: number; explanation: string | null }>;
type AnalyzeFn = (id: string) => Promise<{ ok: false; message: string; upgrade?: boolean } | { ok: true; data: TextAnalysis }>;
export interface TextAnalysis {
  tipo: string;
  genero: string;
  tema: string;
  tese: string | null;
  pontos_principais: string[];
  paragrafos: { numero: number; funcao: string; resumo: string }[];
  recursos: string[];
  dica: string;
}

export function Runner({
  questions,
  initialFavorites,
  mode = "banco",
  answer = answerQuestion,
  answerPast,
  analyze,
  course,
}: {
  questions: RunnerQuestion[];
  initialFavorites: string[];
  /** "banco": questões inéditas (favoritas, caderno, lançar no progresso). "provas": questões de provas anteriores. */
  mode?: "banco" | "provas";
  answer?: AnswerFn;
  /** Bloco misto: corrige as questões de prova anterior. */
  answerPast?: AnswerFn;
  /** Teste rápido de um curso base: no fim, oferece marcar o curso como concluído. */
  course?: { slug: string; title: string };
  analyze?: AnalyzeFn;
}) {
  const [analysis, setAnalysis] = useState<Record<string, TextAnalysis | string>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [struck, setStruck] = useState<Record<string, number[]>>({});
  const [favs, setFavs] = useState(() => new Set(initialFavorites));
  const [focus, setFocus] = useState(false);
  const [size, setSize] = useState(1);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [logged, setLogged] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();

  const q = questions[i];
  const ans = answers[q?.id];
  const answered = Object.keys(answers).length;
  const right = Object.values(answers).filter((a) => a.correct).length;
  const finished = answered === questions.length;
  const elapsed = Math.floor((now - startedAt) / 1000);
  const p = pace(elapsed, answered, questions.length - answered);

  useEffect(() => {
    if (finished) return;
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, [finished]);

  // Modo foco: esconde menu, barra de abas e faixas do topo.
  useEffect(() => {
    const h = document.documentElement;
    if (focus) h.setAttribute("data-foco", "1");
    else h.removeAttribute("data-foco");
    return () => h.removeAttribute("data-foco");
  }, [focus]);

  const respond = useCallback(() => {
    if (!q || ans || picked[q.id] == null || pending) return;
    start(async () => {
      const r = await (q.origin === "provas" && answerPast ? answerPast : answer)(q.id, picked[q.id]);
      if (!r.ok) return toast(r.message);
      setAnswers((a) => ({ ...a, [q.id]: { chosen: picked[q.id], correct: r.correct, correctIndex: r.correctIndex, explanation: r.explanation } }));
    });
  }, [q, ans, picked, pending, toast, answer, answerPast]);

  async function runAnalysis() {
    if (!q || !analyze || analyzing) return;
    setAnalyzing(true);
    const r = await analyze(q.id);
    setAnalyzing(false);
    setAnalysis((s) => ({ ...s, [q.id]: r.ok ? r.data : r.message }));
  }

  const fav = useCallback(() => {
    if (!q || q.origin === "provas" || mode === "provas") return;
    const on = !favs.has(q.id);
    setFavs((s) => {
      const n = new Set(s);
      if (on) n.add(q.id);
      else n.delete(q.id);
      return n;
    });
    toggleFavorite(q.id, on).then((r) => !r.ok && toast(r.message));
  }, [q, favs, toast, mode]);

  const choose = useCallback(
    (k: number) => {
      if (!q || ans || (struck[q.id] ?? []).includes(k)) return;
      setPicked((s) => ({ ...s, [q.id]: k }));
    },
    [q, ans, struck],
  );

  const strike = (k: number) => {
    if (!q || ans) return;
    setStruck((s) => {
      const cur = s[q.id] ?? [];
      return { ...s, [q.id]: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k] };
    });
    if (picked[q.id] === k) setPicked((s) => ({ ...s, [q.id]: -1 }));
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const idx = LETTERS.findIndex((l) => l.toLowerCase() === k);
      if (idx >= 0 && q && idx < q.options.length) {
        e.preventDefault();
        choose(idx);
      } else if (k === "enter") {
        e.preventDefault();
        if (ans) setI((x) => Math.min(questions.length - 1, x + 1));
        else respond();
      } else if (k === "arrowright") setI((x) => Math.min(questions.length - 1, x + 1));
      else if (k === "arrowleft") setI((x) => Math.max(0, x - 1));
      else if (k === "f") fav();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, ans, choose, respond, fav, questions.length]);

  const perTopic = useMemo(() => {
    const m = new Map<string, { userTopicId: string; title: string; q: number; ok: number }>();
    for (const x of questions) {
      const a = answers[x.id];
      if (!a || !x.userTopicId) continue;
      const s = m.get(x.userTopicId) ?? { userTopicId: x.userTopicId, title: x.topicTitle, q: 0, ok: 0 };
      s.q++;
      if (a.correct) s.ok++;
      m.set(x.userTopicId, s);
    }
    return [...m.values()];
  }, [answers, questions]);

  if (!q) return <p className="paper-card">Bloco vazio.</p>;
  const pct = answered ? Math.round((right / answered) * 100) : 0;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="hero flex items-center gap-3 rounded-2xl px-4 py-3 sm:px-5 sm:py-3">
          <Link href={mode === "provas" ? "/provas" : "/questoes"} className="btn border-white/15 bg-white/10 px-3 py-1.5 text-sm text-white">
            <ArrowLeft aria-hidden className="size-4" /> {mode === "provas" ? "Provas" : "Questões"}
          </Link>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full bg-white/10 disabled:opacity-40"
            onClick={() => setI(i - 1)}
            disabled={i === 0}
            aria-label="Questão anterior"
          >
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <p className="font-bold whitespace-nowrap" aria-live="polite">
            Questão {i + 1} <span className="hero-muted">de {questions.length}</span>
          </p>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full bg-white text-[#0b1626] disabled:opacity-40"
            onClick={() => setI(i + 1)}
            disabled={i === questions.length - 1}
            aria-label="Próxima questão"
          >
            <ArrowRight aria-hidden className="size-4" />
          </button>
          <div className="hidden flex-1 gap-1 sm:flex" aria-hidden>
            {questions.map((x, k) => (
              <span
                key={x.id}
                className={`h-1.5 flex-1 rounded-full ${k === i ? "bg-[var(--marker)]" : answers[x.id] ? (answers[x.id].correct ? "bg-[var(--good)]" : "bg-[var(--bad)]") : "bg-white/20"}`}
              />
            ))}
          </div>
        </div>

        <article className="paper-card flex flex-col gap-4" aria-labelledby="enunciado">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap gap-2 text-xs">
              {/* Origem em destaque: no bloco misto o aluno precisa ver na hora se é de prova real ou inédita. */}
              {q.sourceLabel ? (
                <span className="chip border-transparent bg-[color-mix(in_srgb,var(--good)_16%,transparent)] font-bold text-good">
                  Prova real · {q.sourceLabel}
                </span>
              ) : (
                <span className="chip border-transparent bg-[color-mix(in_srgb,var(--marker)_28%,transparent)] font-bold text-[var(--text)]">
                  Inédita{q.board ? ` · estilo ${q.board}` : ""}
                </span>
              )}
              <span className="chip border-[var(--rule)] bg-soft">
                <span className="size-1.5 rounded-full bg-[var(--ink)]" aria-hidden /> {q.topicTitle || q.partName}
              </span>
              <span className="chip border-[var(--rule)] bg-soft font-mono">#{q.id.slice(0, 6).toUpperCase()}</span>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                className="btn px-2.5 py-1.5 text-sm"
                onClick={() => setSize((size + 1) % SIZES.length)}
                aria-label="Mudar o tamanho da letra"
              >
                <Type aria-hidden className="size-4" />
              </button>
              {q.userTopicId && (
                <Link href={`/edital/${q.userTopicId}`} className="btn px-2.5 py-1.5 text-sm">
                  <NotebookPen aria-hidden className="size-4" /> Caderno
                </Link>
              )}
              <button
                type="button"
                className={`btn px-2.5 py-1.5 text-sm ${mode === "provas" || q.origin === "provas" ? "hidden" : ""}`}
                onClick={fav}
                aria-pressed={favs.has(q.id)}
              >
                <Star aria-hidden className={`size-4 ${favs.has(q.id) ? "fill-[var(--marker)] text-[var(--marker)]" : ""}`} />{" "}
                {favs.has(q.id) ? "Favorita" : "Favoritar"}
              </button>
            </div>
          </div>

          {q.supportText && (
            <details open className="rounded-xl border border-[var(--rule)] bg-soft p-3">
              <summary className="cursor-pointer font-bold">Texto de apoio</summary>
              <p className={`mt-2 ${SIZES[Math.max(0, size - 1)]} leading-relaxed whitespace-pre-line`}>{q.supportText}</p>
              {analyze && (
                <div className="mt-3 flex flex-col gap-2 border-t border-[var(--rule)] pt-3">
                  {!analysis[q.id] && (
                    <button type="button" className="btn self-start text-sm" onClick={runAnalysis} disabled={analyzing}>
                      🔎 {analyzing ? "Analisando o texto…" : "Analisar o texto (IA+)"}
                    </button>
                  )}
                  {typeof analysis[q.id] === "string" && <p className="note-err text-sm">{analysis[q.id] as string}</p>}
                  {analysis[q.id] && typeof analysis[q.id] === "object" && <AnalysisView a={analysis[q.id] as TextAnalysis} />}
                </div>
              )}
            </details>
          )}

          <p id="enunciado" className={`${SIZES[size]} leading-relaxed whitespace-pre-line`}>
            {q.stem}
          </p>
          <SpeakButton text={`${q.stem}. ${q.options.map((o, k) => `${LETTERS[k]}: ${o}`).join(". ")}`} />

          <div role="radiogroup" aria-labelledby="enunciado" className="flex flex-col gap-2">
            {q.options.map((o, k) => {
              const isStruck = (struck[q.id] ?? []).includes(k);
              const sel = (ans ? ans.chosen : picked[q.id]) === k;
              const state = ans ? (k === ans.correctIndex ? "certa" : sel ? "errada" : "") : "";
              return (
                <div
                  key={k}
                  className={`flex items-center gap-2 rounded-xl border p-1 ${
                    state === "certa"
                      ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)]"
                      : state === "errada"
                        ? "border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)]"
                        : sel
                          ? "border-[var(--ink)] bg-soft"
                          : "border-transparent bg-soft"
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={!!ans || isStruck}
                    onClick={() => choose(k)}
                    className={`flex flex-1 items-center gap-3 rounded-lg p-2 text-left ${SIZES[Math.max(0, size - 1)]} ${isStruck ? "text-muted line-through" : ""}`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg border font-bold ${sel ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--rule)] bg-card"}`}
                    >
                      {LETTERS[k]}
                    </span>
                    <span>{o}</span>
                  </button>
                  {!ans && (
                    <button
                      type="button"
                      onClick={() => strike(k)}
                      aria-pressed={isStruck}
                      aria-label={`Riscar a alternativa ${LETTERS[k]}`}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-card"
                    >
                      <Scissors aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {ans ? (
            <div className={ans.correct ? "note-ok" : "note-err"} role="status">
              <p className="text-lg">{ans.correct ? "✓ Acertou!" : `✗ Resposta certa: ${LETTERS[ans.correctIndex]}`}</p>
              {q.answerLabel && <p className="text-xs font-semibold opacity-80">{q.answerLabel}</p>}
              {ans.explanation && <p className="mt-1 font-normal">{ans.explanation}</p>}
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            {!ans ? (
              <button type="button" className="btn-primary" onClick={respond} disabled={pending || picked[q.id] == null || picked[q.id] < 0}>
                {pending ? "Corrigindo…" : "Responder"}
              </button>
            ) : i < questions.length - 1 ? (
              <button type="button" className="btn-primary" onClick={() => setI(i + 1)}>
                Próxima <ArrowRight aria-hidden className="size-4" />
              </button>
            ) : null}
          </div>
        </article>

        {finished && course && <CourseVerdict course={course} right={right} total={questions.length} />}
        {finished && (
          <section className="paper-card flex flex-col gap-3" aria-labelledby="fim-t">
            <h2 id="fim-t" className="text-xl font-extrabold">
              Bloco concluído: {right} de {questions.length} ({pct}%)
            </h2>
            <ul className="flex flex-col gap-1 text-sm">
              {perTopic.map((t) => (
                <li key={t.userTopicId} className="flex justify-between gap-2 rounded-lg bg-soft px-3 py-2">
                  <span>{t.title}</span>
                  <b className={t.ok / t.q < 0.6 ? "text-bad" : "text-good"}>
                    {t.ok}/{t.q}
                  </b>
                </li>
              ))}
            </ul>
            {mode === "provas" && (
              <Link href="/provas" className="btn-primary self-start">
                Voltar às provas anteriores
              </Link>
            )}
            <p className={`text-sm text-muted ${mode === "provas" ? "hidden" : ""}`}>
              Lançar no progresso registra a etapa ① do Método Reverso (questões) em cada assunto. Depois faça a análise dos erros e o micro-resumo no
              caderno.
            </p>
            <div className={`flex flex-wrap gap-2 ${mode === "provas" ? "hidden" : ""}`}>
              <button
                type="button"
                className="btn-primary"
                disabled={logged || pending || !perTopic.length}
                onClick={() =>
                  start(async () => {
                    const r = await logBlock(perTopic.map(({ userTopicId, q: n, ok }) => ({ userTopicId, q: n, ok })));
                    toast(r.ok ? "Lançado no seu progresso. ✓" : r.message);
                    if (r.ok) setLogged(true);
                  })
                }
              >
                {logged ? "✓ Lançado" : "Lançar no meu progresso"}
              </button>
              <button
                type="button"
                className="btn-dark"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await startBlock("mix", null);
                    if (r && !r.ok) toast(r.message);
                  })
                }
              >
                Novo bloco
              </button>
              {right < questions.length && (
                <button
                  type="button"
                  className="btn"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const r = await startBlock("erradas", null);
                      if (r && !r.ok) toast(r.message);
                    })
                  }
                >
                  Refazer as que errei
                </button>
              )}
            </div>
          </section>
        )}
      </div>

      <aside className="paper-card flex flex-col gap-4 p-4 lg:sticky lg:top-3" aria-label="Painel da sessão">
        <label className="flex items-center justify-between gap-3">
          <span>
            <b className="block">Modo foco</b>
            <span className="text-xs text-muted">Esconde menus e barras</span>
          </span>
          <input type="checkbox" role="switch" className="size-6 accent-[var(--ink)]" checked={focus} onChange={(e) => setFocus(e.target.checked)} />
        </label>

        <div className="border-t border-[var(--rule)] pt-3">
          <p className="eyebrow mb-2 text-muted">Desempenho da sessão</p>
          <div className="flex items-center gap-3">
            <Ring pct={pct} size={64} stroke={7}>
              <span className="text-sm font-extrabold">{answered ? `${pct}%` : "–"}</span>
            </Ring>
            <p className="text-sm text-muted">
              {answered ? "Seu aproveitamento neste bloco." : "Responda a primeira questão para o placar começar."}
            </p>
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[color-mix(in_srgb,var(--good)_12%,transparent)] p-2">
              <dt className="text-[0.65rem] font-bold text-good uppercase">Acertos</dt>
              <dd className="text-2xl font-extrabold">{right}</dd>
            </div>
            <div className="rounded-xl bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] p-2">
              <dt className="text-[0.65rem] font-bold text-bad uppercase">Erros</dt>
              <dd className="text-2xl font-extrabold">{answered - right}</dd>
            </div>
            <div className="rounded-xl bg-soft p-2">
              <dt className="text-[0.65rem] font-bold text-muted uppercase">Faltam</dt>
              <dd className="text-2xl font-extrabold">{questions.length - answered}</dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-[var(--rule)] pt-3">
          <p className="eyebrow mb-2 text-muted">Ritmo</p>
          <dl className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-[0.65rem] font-bold text-muted uppercase">Sessão</dt>
              <dd className="font-mono font-bold">{mmss(elapsed)}</dd>
            </div>
            <div>
              <dt className="text-[0.65rem] font-bold text-muted uppercase">Por questão</dt>
              <dd className="font-mono font-bold">{p.perQuestion != null ? mmss(p.perQuestion) : "—"}</dd>
            </div>
            <div>
              <dt className="text-[0.65rem] font-bold text-muted uppercase">Previsão</dt>
              <dd className="font-mono font-bold">{p.forecast != null ? mmss(p.forecast) : "—"}</dd>
            </div>
          </dl>
          <p className="mt-1 text-xs text-muted">Média e previsão contam só o que você já respondeu nesta sessão.</p>
        </div>

        <div className="border-t border-[var(--rule)] pt-3">
          <p className="eyebrow mb-2 flex justify-between text-muted">
            <span>Mapa do bloco</span>
            <span>
              {i + 1} de {questions.length}
            </span>
          </p>
          <ol className="grid grid-cols-5 gap-1.5">
            {questions.map((x, k) => {
              const a = answers[x.id];
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => setI(k)}
                    aria-current={k === i ? "step" : undefined}
                    aria-label={`Questão ${k + 1}${a ? (a.correct ? ", acertou" : ", errou") : ""}`}
                    className={`h-9 w-full rounded-lg text-sm font-bold ${a ? (a.correct ? "bg-[var(--good)] text-white" : "bg-[var(--bad)] text-white") : "bg-soft"} ${k === i ? "ring-2 ring-[var(--ink)]" : ""}`}
                  >
                    {k + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="hidden border-t border-[var(--rule)] pt-3 sm:block">
          <p className="eyebrow mb-2 text-muted">Atalhos do teclado</p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            <dt>
              <kbd className="kbd">A</kbd>–<kbd className="kbd">E</kbd>
            </dt>
            <dd>escolhe</dd>
            <dt>
              <kbd className="kbd">Enter</kbd>
            </dt>
            <dd>responde / próxima</dd>
            <dt>
              <kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd>
            </dt>
            <dd>navega</dd>
            <dt>
              <kbd className="kbd">F</kbd>
            </dt>
            <dd>favorita</dd>
          </dl>
        </div>
      </aside>
    </div>
  );
}

/** Resultado de "Analisar o texto": tipo, tese, pontos principais e o papel de cada parágrafo. */
function AnalysisView({ a }: { a: TextAnalysis }) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex flex-wrap gap-2">
        <span className="chip border-[var(--rule)] bg-card">Tipo: {a.tipo}</span>
        <span className="chip border-[var(--rule)] bg-card">Gênero: {a.genero}</span>
      </div>
      <p>
        <b>Tema:</b> {a.tema}
      </p>
      {a.tese && (
        <p>
          <b>Tese do autor:</b> {a.tese}
        </p>
      )}
      <div>
        <b>Pontos principais</b>
        <ul className="mt-1 list-disc pl-5">
          {a.pontos_principais.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      <div>
        <b>Parágrafo a parágrafo</b>
        <ol className="mt-1 flex flex-col gap-1">
          {a.paragrafos.map((p) => (
            <li key={p.numero} className="rounded-lg bg-card px-3 py-1.5">
              <b>{p.numero}º</b> <span className="text-ink">({p.funcao})</span> {p.resumo}
            </li>
          ))}
        </ol>
      </div>
      {a.recursos.length > 0 && (
        <p>
          <b>Fique de olho:</b> {a.recursos.join(" · ")}
        </p>
      )}
      <p className="rounded-lg bg-[color-mix(in_srgb,var(--marker)_18%,transparent)] px-3 py-2">
        <b>Dica:</b> {a.dica}
      </p>
    </div>
  );
}

/** Fim do teste rápido de um curso base: acertou 80% ou mais → pode pular o curso. */
function CourseVerdict({ course, right, total }: { course: { slug: string; title: string }; right: number; total: number }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const toast = useToast();
  const pass = right >= Math.ceil(total * 0.8);
  return (
    <section className={`paper-card flex flex-col gap-2 ${pass ? "ring-2 ring-[var(--good)]" : ""}`} aria-labelledby="curso-t">
      <h2 id="curso-t" className="text-xl font-extrabold">
        Teste rápido de {course.title}: {right} de {total}
      </h2>
      {pass ? (
        <>
          <p>Você já domina o básico deste curso. Pode marcá-lo como concluído e seguir direto para os assuntos do edital.</p>
          <button
            type="button"
            className="btn-primary self-start"
            disabled={pending || done}
            onClick={() =>
              start(async () => {
                const r = await markCourseDone(course.slug);
                toast(r.ok ? (r.message ?? "") : r.message);
                if (r.ok) setDone(true);
              })
            }
          >
            {done ? "Curso concluído ✓" : "Marcar o curso como concluído"}
          </button>
        </>
      ) : (
        <>
          <p>Vale fazer o curso: são lições curtas que vão deixar os assuntos do edital bem mais fáceis.</p>
          <Link href={`/base/${course.slug}`} className="btn-primary self-start">
            Ir para o curso
          </Link>
        </>
      )}
    </section>
  );
}
