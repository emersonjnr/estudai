"use client";

import { useActionState, useState } from "react";
import { startExam, type ActionResult } from "@/lib/data/actions";
import { CAREERS, STATUS_LABEL } from "@/content/careers";
import { TAB_LABEL, type ExamTab } from "@/domain/exam-tabs";
import { groupExams } from "@/domain/exam-groups";

export interface CatalogExam {
  id: string;
  title: string;
  examDate: string | null;
  situation: string;
  tab: ExamTab;
  registrationEnd: string | null;
  vacancies: number | null;
  salaryCents: number | null;
  city: string | null;
  provisional: boolean;
  /** propria = edital cadastrado; modelo = copia de outro edital da banca; nenhuma = aluno monta. */
  structure: "propria" | "modelo" | "nenhuma";
  note: string | null;
  board: string | null;
  career: string;
}

const TABS: ExamTab[] = ["abertos", "em_breve", "previstos", "concluidos"];
const TAB_HINT: Record<ExamTab, string> = {
  abertos: "Dá para se inscrever agora.",
  em_breve: "Inscrições encerradas: para quem já se inscreveu e vai fazer a prova.",
  previstos: "Anunciados, mas sem edital publicado. Comece pelo edital anterior.",
  concluidos: "Já aconteceram: ótimos para treinar com a prova anterior.",
};
const br = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "a definir");
const money = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function StartForm({
  exams,
  loadError,
  hasCurrent,
  canAdd,
  maxExams,
  preferAdd,
}: {
  exams: CatalogExam[];
  loadError?: boolean;
  hasCurrent: boolean;
  canAdd: boolean;
  maxExams: number;
  preferAdd: boolean;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(startExam, null);
  const available = CAREERS.filter((c) => c.status === "disponivel");
  const [career, setCareer] = useState(available[0]?.slug ?? "educacao");
  const ofCareer = exams.filter((e) => e.career === career);
  const [tab, setTab] = useState<ExamTab>(() => TABS.find((t) => ofCareer.some((e) => e.tab === t)) ?? "abertos");
  const [mode, setMode] = useState<"catalogo" | "manual">(exams.length ? "catalogo" : "manual");
  const [examId, setExamId] = useState(() => ofCareer.find((e) => e.tab === tab)?.id ?? "");
  const [keep, setKeep] = useState<"substituir" | "adicionar">(preferAdd && canAdd ? "adicionar" : "substituir");
  const visible = ofCareer.filter((e) => e.tab === tab);
  const tabCount = (t: ExamTab) => ofCareer.filter((e) => e.tab === t).length;
  function pickCareer(slug: string) {
    setCareer(slug);
    const list = exams.filter((e) => e.career === slug);
    const firstTab = TABS.find((t) => list.some((e) => e.tab === t)) ?? "abertos";
    setTab(firstTab);
    const first = list.find((e) => e.tab === firstTab);
    if (first) {
      setMode("catalogo");
      setExamId(first.id);
    } else setMode("manual");
  }
  const selected = exams.find((e) => e.id === examId);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="keep" value={keep} />

      <fieldset className="paper-card flex flex-col gap-2">
        <legend className="text-lg font-bold">① Sua carreira</legend>
        <div role="radiogroup" aria-label="Carreira" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CAREERS.map((c) => {
            const on = c.status === "disponivel";
            const selected = career === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!on}
                onClick={() => pickCareer(c.slug)}
                className={`rounded-xl border-2 p-2 text-left text-sm ${selected ? "border-[var(--ink)] font-semibold" : on ? "border-[var(--rule)]" : "border-[var(--rule)] opacity-60"}`}
              >
                <span aria-hidden>{c.icon}</span> {c.name}
                <span className="block text-xs text-muted">{selected ? "✓ escolhida" : on ? c.examples : STATUS_LABEL[c.status]}</span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted">As outras carreiras chegam aos poucos, com o mesmo método.</p>
      </fieldset>

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="text-lg font-bold">② Seu concurso</legend>
        {loadError && <p className="note-err">Não consegui carregar a lista agora. Você pode montar o seu edital à mão.</p>}

        <div role="tablist" aria-label="Situação dos concursos" className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--rule)] p-1 sm:grid-cols-4">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                const firstOfTab = ofCareer.find((e) => e.tab === t);
                if (firstOfTab && mode === "catalogo") setExamId(firstOfTab.id);
              }}
              className={`rounded-lg px-2 py-2 text-sm font-semibold ${tab === t ? "bg-[var(--card)] text-ink shadow" : "text-[var(--text)]"}`}
            >
              {TAB_LABEL[t]} <span className="text-xs">({tabCount(t)})</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted" role="status">
          {TAB_HINT[tab]}
        </p>

        {visible.length === 0 && (
          <p className="rounded-xl border-2 border-dashed border-[var(--rule)] p-3 text-sm">Nenhum concurso nesta aba agora.</p>
        )}
        {groupExams(visible).map((g) => {
          // Cartão do edital; se ele tem vários cargos/componentes, um seletor escolhe qual.
          const chosen = g.items.find((i) => i.exam.id === examId) ?? g.items[0];
          const e = chosen.exam;
          const on = mode === "catalogo" && g.items.some((i) => i.exam.id === examId);
          return (
            <div key={g.key} className="flex items-start gap-3 rounded-xl border-2 border-[var(--rule)] p-3 has-[:checked]:border-[var(--ink)]">
              <input
                type="radio"
                name="pick"
                id={`pick-${g.key}`}
                className="mt-1 size-5 shrink-0"
                checked={on}
                onChange={() => {
                  setMode("catalogo");
                  setExamId(chosen.exam.id);
                }}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <label htmlFor={`pick-${g.key}`} className="font-bold">
                  {g.title}
                </label>
                {g.items.length > 1 && (
                  <label className="flex flex-col gap-1 text-sm font-semibold">
                    Cargo ou componente ({g.items.length} opções)
                    <select
                      className="field"
                      value={chosen.exam.id}
                      onChange={(ev) => {
                        setMode("catalogo");
                        setExamId(ev.target.value);
                      }}
                    >
                      {g.items.map((i) => (
                        <option key={i.exam.id} value={i.exam.id}>
                          {i.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <span className="text-sm text-muted">
                  {[
                    e.city && `📍 ${e.city}`,
                    e.board && `Banca ${e.board}`,
                    e.tab === "abertos" && e.registrationEnd && `inscrições até ${br(e.registrationEnd)}`,
                    `prova: ${br(e.examDate)}`,
                    e.vacancies && `${e.vacancies} vagas`,
                    e.salaryCents && money(e.salaryCents),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {e.structure === "nenhuma" ? (
                  <span className="text-xs font-semibold text-bad">⚠️ Edital ainda não estruturado: você escreve as partes e os assuntos.</span>
                ) : e.structure === "modelo" || e.provisional ? (
                  <span className="text-xs font-semibold text-bad">⚠️ Assuntos provisórios: confira no edital oficial.</span>
                ) : (
                  <span className="text-xs text-good">✓ Edital pronto, com assuntos e prioridades.</span>
                )}
                {e.note && <span className="text-xs text-muted">{e.note}</span>}
              </span>
            </div>
          );
        })}

        <label className="flex items-start gap-3 rounded-xl border-2 border-dashed border-[var(--rule)] p-3 has-[:checked]:border-[var(--ink)]">
          <input type="radio" name="pick" className="mt-1 size-5 shrink-0" checked={mode === "manual"} onChange={() => setMode("manual")} />
          <span>
            <b>Outro concurso / ainda não sei</b>
            <span className="block text-sm text-muted">Você dá um nome e escreve as partes e os assuntos do seu edital.</span>
          </span>
        </label>
        {mode === "catalogo" && <input type="hidden" name="examId" value={examId} />}
        {mode === "manual" && (
          <label className="flex flex-col gap-1 font-semibold">
            Nome do seu edital
            <input name="title" className="field" placeholder="ex.: Professor PEB I – Guarujá" maxLength={120} required />
          </label>
        )}
      </fieldset>

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="text-lg font-bold">③ Seu tempo</legend>
        <label className="flex flex-col gap-1 font-semibold">
          Data da prova {mode === "catalogo" ? "(se mudou, ajuste aqui)" : "(se já souber)"}
          <input name="examDate" type="date" className="field" defaultValue={mode === "catalogo" ? (selected?.examDate ?? "") : ""} key={mode + examId} />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Quantas horas por dia você consegue estudar?
          <select name="hours" className="field" defaultValue="2">
            {[0.5, 1, 1.5, 2, 3, 4, 5, 6].map((h) => (
              <option key={h} value={h}>
                {h < 1 ? "30 minutos" : `${String(h).replace(".", ",")} hora${h > 1 ? "s" : ""}`}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      {hasCurrent && (
        <fieldset className="paper-card flex flex-col gap-2">
          <legend className="text-lg font-bold">E o concurso que você já estuda?</legend>
          <label className="flex items-start gap-2">
            <input type="radio" name="keepChoice" className="mt-1 size-5" checked={keep === "substituir"} onChange={() => setKeep("substituir")} />
            <span>
              <b>Substituir</b>
              <span className="block text-sm text-muted">O atual vai para o arquivo, com caderno e cards salvos.</span>
            </span>
          </label>
          <label className={`flex items-start gap-2 ${canAdd ? "" : "opacity-60"}`}>
            <input type="radio" name="keepChoice" className="mt-1 size-5" disabled={!canAdd} checked={keep === "adicionar"} onChange={() => setKeep("adicionar")} />
            <span>
              <b>Estudar os dois</b>
              <span className="block text-sm text-muted">
                {canAdd ? `Seu plano permite até ${maxExams} concursos ao mesmo tempo.` : "Disponível no plano com IA+ (até 3 concursos ao mesmo tempo)."}
              </span>
            </span>
          </label>
        </fieldset>
      )}

      <button className="btn-primary" disabled={pending || (mode === "catalogo" && !examId)}>
        {pending ? "Montando seu edital…" : "Montar meu edital"}
      </button>
      {state && !state.ok && (
        <p role="alert" className="note-err">
          {state.message}
        </p>
      )}
    </form>
  );
}
