"use client";

import { useActionState, useState } from "react";
import { startExam, type ActionResult } from "@/lib/data/actions";

export interface CatalogExam {
  id: string;
  title: string;
  examDate: string | null;
  situation: string;
  registrationEnd: string | null;
  vacancies: number | null;
  salaryCents: number | null;
  provisional: boolean;
  /** propria = edital cadastrado; modelo = copia de outro edital da banca; nenhuma = aluno monta. */
  structure: "propria" | "modelo" | "nenhuma";
  note: string | null;
  board: string | null;
}

const SITUATION: Record<string, { label: string; cls: string; group: string }> = {
  inscricoes_abertas: { label: "Inscrições abertas", cls: "bg-[color-mix(in_srgb,var(--good)_20%,transparent)] text-good", group: "Inscrições abertas" },
  previsto: { label: "Previsto", cls: "bg-marker text-black", group: "Previstos" },
  inscricoes_encerradas: { label: "Inscrições encerradas", cls: "bg-[var(--rule)] text-muted", group: "Já aconteceram (bons para treinar)" },
  prova_realizada: { label: "Prova realizada", cls: "bg-[var(--rule)] text-muted", group: "Já aconteceram (bons para treinar)" },
  homologado: { label: "Homologado", cls: "bg-[var(--rule)] text-muted", group: "Já aconteceram (bons para treinar)" },
};
const money = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const br = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "data a definir");

export function StartForm({ exams, loadError }: { exams: CatalogExam[]; loadError?: boolean }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(startExam, null);
  const [mode, setMode] = useState<"catalogo" | "manual">(exams.length ? "catalogo" : "manual");
  const [examId, setExamId] = useState(exams[0]?.id ?? "");

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="mode" value={mode} />

      <fieldset className="paper-card flex flex-col gap-2">
        <legend className="text-lg font-bold">① Sua carreira</legend>
        <p className="rounded-xl border-2 border-[var(--ink)] p-3 font-semibold">👩‍🏫 Professores</p>
        <p className="text-sm text-muted">Bancários (Banco do Brasil) e outras carreiras chegam em breve.</p>
      </fieldset>

      <fieldset className="paper-card flex flex-col gap-3">
        <legend className="text-lg font-bold">② Seu concurso</legend>
        {loadError && <p className="note-err">Não consegui carregar a lista de concursos agora. Você pode montar o seu edital à mão.</p>}
        {exams.map((e, i) => (
          <div key={e.id} className="flex flex-col gap-2">
          {(i === 0 || SITUATION[exams[i - 1].situation]?.group !== SITUATION[e.situation]?.group) && (
            <h3 className="pt-1 text-sm font-bold uppercase tracking-wide text-muted">{SITUATION[e.situation]?.group ?? "Outros"}</h3>
          )}
          <label className="flex items-start gap-3 rounded-xl border-2 border-[var(--rule)] p-3 has-[:checked]:border-[var(--ink)]">
            <input
              type="radio"
              name="pick"
              className="mt-1 size-5"
              checked={mode === "catalogo" && examId === e.id}
              onChange={() => {
                setMode("catalogo");
                setExamId(e.id);
              }}
            />
            <span className="flex flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2">
                <b>{e.title}</b>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${SITUATION[e.situation]?.cls ?? ""}`}>{SITUATION[e.situation]?.label ?? e.situation}</span>
              </span>
              <span className="text-sm text-muted">
                {[
                  e.board && `Banca ${e.board}`,
                  e.situation === "inscricoes_abertas" && e.registrationEnd && `inscrições até ${br(e.registrationEnd)}`,
                  `prova: ${br(e.examDate)}`,
                  e.vacancies && `${e.vacancies} vagas`,
                  e.salaryCents && `salário ${money(e.salaryCents)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              {e.structure === "nenhuma" ? (
                <span className="text-xs font-semibold text-bad">⚠️ Edital ainda não estruturado: você começa com o edital vazio e escreve as partes e os assuntos.</span>
              ) : e.structure === "modelo" || e.provisional ? (
                <span className="text-xs font-semibold text-bad">⚠️ Assuntos provisórios (modelo IBAM de Santos). Confira no edital oficial.</span>
              ) : (
                <span className="text-xs text-muted">Edital pronto, com assuntos e prioridades.</span>
              )}
              {e.note && <span className="text-xs text-muted">{e.note}</span>}
            </span>
          </label>
          </div>
        ))}
        <label className="flex items-start gap-3 rounded-xl border-2 border-[var(--rule)] p-3 has-[:checked]:border-[var(--ink)]">
          <input type="radio" name="pick" className="mt-1 size-5" checked={mode === "manual"} onChange={() => setMode("manual")} />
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
          <input
            name="examDate"
            type="date"
            className="field"
            defaultValue={mode === "catalogo" ? (exams.find((e) => e.id === examId)?.examDate ?? "") : ""}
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

      <button className="btn-primary" disabled={pending}>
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
