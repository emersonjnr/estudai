"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { finishSession } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

/** Etapas na proporção 5:4:3 do tempo da sessão (2h → 50/40/30; 1h → 25/20/15). */
export function sessionSteps(budget: number) {
  const b = Math.max(15, Math.round(budget));
  const q = Math.round((b * 5) / 12);
  const e = Math.round((b * 4) / 12);
  return [
    { title: "① Questões", text: "Resolva as questões do assunto, sem consultar nada.", min: q },
    { title: "② Análise dos erros", text: "Corrija e entenda o porquê de cada erro.", min: e },
    { title: "③ Micro-resumo", text: "Escreva no caderno do assunto só o que caiu nas questões.", min: b - q - e },
  ];
}

const DRAFT_KEY = "sessao-rascunho-v1";
type Draft = { day: string; topicId: string; steps: boolean[]; q: string; ok: string };
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const empty = (): Draft => ({ day: today(), topicId: "", steps: [false, false, false], q: "", ok: "" });

export function SessionCard({
  topics,
  initialTopicId,
  budget = 120,
}: {
  topics: { part: string; topics: { id: string; title: string }[] }[];
  initialTopicId?: string;
  /** Minutos da sessão de hoje (do seu tempo por dia). */
  budget?: number;
}) {
  const STEPS = sessionSteps(budget);
  const [d, setD] = useState<Draft>(empty);
  const [timer, setTimer] = useState<{ i: number; end: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [pending, start] = useTransition();
  const toast = useToast();

  // Rascunho do dia no aparelho (como no protótipo): não perde se fechar a página.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
      // Lê o rascunho do aparelho só depois de montar (no servidor não existe localStorage; ler no render quebraria a hidratação).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved?.day === today()) setD(saved);
    } catch {}
    // Veio da Jornada ("Começar"): o assunto já vem escolhido.
    const valid = initialTopicId && topics.some((g) => g.topics.some((t) => t.id === initialTopicId));
    if (valid) setD((prev) => (prev.topicId === initialTopicId ? prev : { ...empty(), topicId: initialTopicId }));
  }, [initialTopicId, topics]);
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch {}
  }, [d]);

  useEffect(() => {
    if (!timer) return;
    const h = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= timer.end) {
        clearInterval(h);
        setTimer(null);
        toast("Tempo da etapa acabou! Marque como feita ✓");
      }
    }, 1000);
    return () => clearInterval(h);
  }, [timer, toast]);

  const hasTopics = topics.some((g) => g.topics.length);
  const label = (i: number, min: number) => {
    if (timer?.i !== i) return `▶ ${min}:00`;
    const left = Math.max(0, Math.round((timer.end - now) / 1000));
    return `⏸ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  };

  function finish() {
    start(async () => {
      const r = await finishSession({ topicId: d.topicId, steps: d.steps, questions: d.q || "0", correct: d.ok || "0" });
      toast(r.message ?? "");
      if (r.ok) setD({ ...empty(), topicId: d.topicId });
    });
  }

  return (
    <section className="paper-card flex flex-col gap-3" aria-labelledby="ses-t">
      <div>
        <h2 id="ses-t" className="text-lg font-bold">
          Estudo de hoje: Método Reverso
        </h2>
        <p className="text-sm text-muted">
          Começa pelas questões, sim! Parece estranho, mas é errando primeiro que você descobre o que a banca cobra. Seu progresso aparece no painel.
        </p>
      </div>

      {hasTopics ? (
        <label className="flex flex-col gap-1 font-semibold">
          Assunto do dia
          <select className="field py-2 text-base" value={d.topicId} onChange={(e) => setD({ ...d, topicId: e.target.value })}>
            <option value="">Escolha um assunto…</option>
            {topics.map((g) =>
              g.topics.length ? (
                <optgroup key={g.part} label={g.part}>
                  {g.topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </optgroup>
              ) : null,
            )}
          </select>
        </label>
      ) : (
        <p className="rounded-xl bg-[var(--rule)] p-3 text-sm">
          Primeiro escreva os assuntos do seu edital em{" "}
          <Link href="/edital" className="font-bold text-ink underline">
            Meu Edital
          </Link>
          .
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {STEPS.map((s, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 rounded-xl border-2 p-3 ${d.steps[i] ? "border-[var(--good)]" : "border-dashed border-[var(--rule)]"}`}
          >
            <button
              aria-pressed={d.steps[i]}
              aria-label={`Marcar ${s.title} como feita`}
              onClick={() => setD({ ...d, steps: d.steps.map((x, k) => (k === i ? !x : x)) })}
              className={`grid size-9 shrink-0 place-items-center rounded-full border-2 font-bold ${d.steps[i] ? "border-[var(--good)] bg-[var(--good)] text-white" : "border-[var(--rule)]"}`}
            >
              ✓
            </button>
            <span className="flex min-w-0 flex-1 flex-col">
              <b>
                {s.title} · {s.min} min
              </b>
              <span className="text-sm text-muted">{s.text}</span>
            </span>
            <button
              className="btn shrink-0 px-2 py-1 font-mono text-sm"
              onClick={() => setTimer(timer?.i === i ? null : { i, end: Date.now() + s.min * 60_000 })}
            >
              {label(i, s.min)}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 font-semibold">
          Questões feitas
          <input
            className="field py-2"
            type="number"
            inputMode="numeric"
            min={0}
            value={d.q}
            onChange={(e) => setD({ ...d, q: e.target.value })}
            placeholder="ex.: 15"
          />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Acertos
          <input
            className="field py-2"
            type="number"
            inputMode="numeric"
            min={0}
            value={d.ok}
            onChange={(e) => setD({ ...d, ok: e.target.value })}
            placeholder="ex.: 11"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary flex-1" disabled={pending || !d.topicId} onClick={finish}>
          {pending ? "Salvando…" : "Concluir sessão"}
        </button>
        {d.topicId && (
          <Link href={`/edital/${d.topicId}`} className="btn flex-1 text-center">
            Abrir caderno do assunto
          </Link>
        )}
      </div>
    </section>
  );
}
