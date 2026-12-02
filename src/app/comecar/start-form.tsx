"use client";

import { useActionState, useState } from "react";
import { startExam, type ActionResult } from "@/lib/data/actions";
import { CAREERS } from "@/content/careers";
import { TAB_LABEL, type ExamTab } from "@/domain/exam-tabs";
import { Search } from "lucide-react";
import { groupExams, splitTitle } from "@/domain/exam-groups";

export interface CatalogExam {
  id: string;
  title: string;
  examDate: string | null;
  situation: string;
  tab: ExamTab;
  /** Trilha geral da carreira (sem edital). */
  track: boolean;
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

const TABS: ExamTab[] = ["abertos", "em_breve", "previstos", "concluidos", "geral"];
const TAB_HINT: Record<ExamTab, string> = {
  abertos: "Dá para se inscrever agora.",
  em_breve: "Inscrições encerradas: para quem já se inscreveu e vai fazer a prova.",
  previstos: "Anunciados, mas sem edital publicado. Comece pelo edital anterior.",
  concluidos: "Já aconteceram: ótimos para treinar com a prova anterior.",
  geral:
    "Sem concurso aberto na sua região? Estude a carreira com os assuntos que mais caem nas provas. Quando abrir um edital, troque e leve o seu progresso.",
};
const br = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "a definir");
const fold = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const money = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Check({ on, small = false }: { on: boolean; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full border-2 text-white ${small ? "size-5 text-[0.6rem]" : "mt-0.5 size-6 text-xs"} ${on ? "border-[var(--ink)] bg-[var(--ink)]" : "border-[var(--rule)] bg-card"}`}
    >
      {on ? "✓" : ""}
    </span>
  );
}

function StructureNote({ exam: e }: { exam: CatalogExam }) {
  if (e.track) return <span className="text-xs font-semibold text-good">✓ Trilha pronta: os assuntos que mais caem, do mais cobrado ao menos.</span>;
  if (e.structure === "nenhuma")
    return <span className="text-xs font-semibold text-bad">⚠️ Edital ainda não estruturado: você escreve as partes e os assuntos.</span>;
  if (e.structure === "modelo" || e.provisional)
    return <span className="text-xs font-semibold text-bad">⚠️ Assuntos provisórios: confira no edital oficial.</span>;
  return <span className="text-xs font-semibold text-good">✓ Edital pronto, com assuntos e prioridades.</span>;
}

export function StartForm({
  exams,
  loadError,
  hasCurrent,
  canAdd,
  maxExams,
  preferAdd,
  askName = false,
}: {
  exams: CatalogExam[];
  loadError?: boolean;
  hasCurrent: boolean;
  canAdd: boolean;
  maxExams: number;
  preferAdd: boolean;
  /** Sem nome de verdade no perfil: pede "Como você quer ser chamado(a)?". */
  askName?: boolean;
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
  const [query, setQuery] = useState("");
  const groups = groupExams(visible);
  const selectedGroup = groups.find((g) => g.items.some((i) => i.exam.id === examId));
  const q = fold(query);
  const options = selectedGroup?.items.filter((i) => !q || fold(i.label).includes(q)) ?? [];

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="keep" value={keep} />

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="eyebrow float-left mb-1 text-ink">① A sua carreira</legend>
        <div role="radiogroup" aria-label="Carreira" className="clear-left grid gap-3 sm:grid-cols-2">
          {available.map((c) => {
            const on = career === c.slug;
            const n = exams.filter((e) => e.career === c.slug).length;
            return (
              <button key={c.slug} type="button" role="radio" aria-checked={on} onClick={() => pickCareer(c.slug)} className="pick-card">
                <Check on={on} />
                <span className="flex min-w-0 flex-col">
                  <b className="text-lg">
                    <span aria-hidden>{c.icon}</span> {c.name}
                  </b>
                  <span className="text-sm text-muted">{c.examples}</span>
                  <span className="mt-1 text-xs font-semibold text-muted">
                    {c.region ? `${c.region} · ` : ""}
                    {n} {n === 1 ? "concurso" : "concursos"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted">Por enquanto: professores e Banco do Brasil. Outras carreiras chegam aos poucos, com o mesmo método.</p>
      </fieldset>

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="eyebrow float-left mb-1 text-ink">② O seu concurso</legend>
        {loadError && <p className="note-err clear-left">Não consegui carregar a lista agora. Você pode montar o seu edital à mão.</p>}

        <div role="tablist" aria-label="Situação dos concursos" className="clear-left grid grid-cols-2 gap-1 rounded-xl bg-soft p-1 sm:grid-cols-5">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                setQuery("");
                const firstOfTab = ofCareer.find((e) => e.tab === t);
                if (firstOfTab && mode === "catalogo") setExamId(firstOfTab.id);
              }}
              className={`rounded-lg px-2 py-2 text-sm font-semibold ${tab === t ? "bg-card text-ink shadow" : "text-muted"}`}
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
        <div role="radiogroup" aria-label="Concurso" className="grid gap-3 md:grid-cols-2">
          {groups.map((g) => {
            const chosen = g.items.find((i) => i.exam.id === examId) ?? g.items[0];
            const e = chosen.exam;
            const on = mode === "catalogo" && g.items.some((i) => i.exam.id === examId);
            return (
              <button
                key={g.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setMode("catalogo");
                  setQuery("");
                  setExamId(chosen.exam.id);
                }}
                className="pick-card"
              >
                <Check on={on} />
                <span className="flex min-w-0 flex-col gap-1">
                  <b className="text-lg leading-snug">{g.title}</b>
                  <span className="text-sm text-muted">
                    {[
                      e.city && `📍 ${e.city}`,
                      e.board && `Banca ${e.board}`,
                      e.tab === "abertos" && e.registrationEnd && `inscrições até ${br(e.registrationEnd)}`,
                      e.track ? "sem data de prova: no seu ritmo" : `prova: ${br(e.examDate)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {g.items.length > 1 ? (
                    <span className="text-xs font-bold text-ink">{g.items.length} opções de cargo ou componente</span>
                  ) : (
                    <span className="text-xs text-muted">
                      {[e.vacancies && `${e.vacancies} vagas`, e.salaryCents && money(e.salaryCents)].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  <StructureNote exam={e} />
                </span>
              </button>
            );
          })}

          <button type="button" role="radio" aria-checked={mode === "manual"} onClick={() => setMode("manual")} className="pick-card border-dashed">
            <Check on={mode === "manual"} />
            <span className="flex flex-col">
              <b className="text-lg">Outro concurso / ainda não sei</b>
              <span className="text-sm text-muted">Você dá um nome e escreve as partes e os assuntos do seu edital.</span>
            </span>
          </button>
        </div>

        {mode === "catalogo" && selectedGroup && selectedGroup.items.length > 1 && (
          <div className="flex flex-col gap-3 rounded-2xl bg-soft p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <p className="eyebrow text-muted" id="opcao-t">
                A sua opção em {selectedGroup.title}
              </p>
              <label className="relative sm:w-64">
                <span className="sr-only">Procurar cargo ou componente</span>
                <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(ev) => setQuery(ev.target.value)}
                  placeholder="Procurar"
                  className="field w-full py-2 pl-9 text-base"
                />
              </label>
            </div>
            <div role="radiogroup" aria-labelledby="opcao-t" className="grid max-h-80 gap-1 overflow-y-auto rounded-xl bg-card p-2 sm:grid-cols-2">
              {options.map((i) => {
                const on = i.exam.id === examId;
                return (
                  <button
                    key={i.exam.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setExamId(i.exam.id)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left ${on ? "bg-soft font-bold" : "hover:bg-soft"}`}
                  >
                    <Check on={on} small />
                    <span className="min-w-0">
                      {i.label}
                      {i.exam.vacancies ? <span className="block text-xs font-normal text-muted">{i.exam.vacancies} vagas</span> : null}
                    </span>
                  </button>
                );
              })}
              {options.length === 0 && <p className="p-2 text-sm text-muted">Nada encontrado com “{query}”.</p>}
            </div>
            {selected && (
              <p className="text-sm text-muted">
                <b className="text-[var(--text)]">{splitTitle(selected.title).label}</b>
                {[selected.vacancies && ` · ${selected.vacancies} vagas`, selected.salaryCents && ` · ${money(selected.salaryCents)}`]
                  .filter(Boolean)
                  .join("")}
                {selected.note ? ` · ${selected.note}` : ""}
              </p>
            )}
          </div>
        )}
        {mode === "catalogo" && selected && selectedGroup?.items.length === 1 && selected.note && (
          <p className="text-sm text-muted">{selected.note}</p>
        )}

        {mode === "catalogo" && <input type="hidden" name="examId" value={examId} />}
        {mode === "manual" && (
          <label className="flex flex-col gap-1 font-semibold">
            Nome do seu edital
            <input name="title" className="field" placeholder="ex.: Professor PEB I – Guarujá" maxLength={120} required />
          </label>
        )}
      </fieldset>

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="eyebrow float-left mb-1 text-ink">③ Você e o seu tempo</legend>
        {askName && (
          <label className="clear-left flex flex-col gap-1 font-semibold">
            Como você quer ser chamado(a)?
            <input name="name" className="field" placeholder="Seu nome e sobrenome" maxLength={60} autoComplete="name" />
          </label>
        )}
        <label className="clear-left flex flex-col gap-1 font-semibold">
          Data da prova {mode === "catalogo" && !selected?.track ? "(se mudou, ajuste aqui)" : "(se já souber)"}
          <input
            name="examDate"
            type="date"
            className="field"
            defaultValue={mode === "catalogo" ? (selected?.examDate ?? "") : ""}
            key={mode + examId}
          />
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
          <legend className="eyebrow float-left mb-1 text-ink">E o concurso que você já estuda?</legend>
          <label className="flex items-start gap-2">
            <input type="radio" name="keepChoice" className="mt-1 size-5" checked={keep === "substituir"} onChange={() => setKeep("substituir")} />
            <span>
              <b>Substituir</b>
              <span className="block text-sm text-muted">
                O atual vai para o arquivo. O que você já estudou vem junto nos assuntos em comum (status, revisões, caderno e cards).
              </span>
            </span>
          </label>
          <label className={`flex items-start gap-2 ${canAdd ? "" : "opacity-60"}`}>
            <input
              type="radio"
              name="keepChoice"
              className="mt-1 size-5"
              disabled={!canAdd}
              checked={keep === "adicionar"}
              onChange={() => setKeep("adicionar")}
            />
            <span>
              <b>Estudar os dois</b>
              <span className="block text-sm text-muted">
                {canAdd
                  ? `Seu plano permite até ${maxExams} concursos ao mesmo tempo.`
                  : "Disponível no plano com IA+ (até 3 concursos ao mesmo tempo)."}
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
