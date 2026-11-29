"use client";

import { useActionState, useState } from "react";
import { startExam, type ActionResult } from "@/lib/data/actions";

export interface CatalogExam {
  id: string;
  title: string;
  examDate: string | null;
  board: string | null;
}

const br = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "data a definir");

export function StartForm({ exams }: { exams: CatalogExam[] }) {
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
        {exams.map((e) => (
          <label key={e.id} className="flex items-start gap-3 rounded-xl border-2 border-[var(--rule)] p-3 has-[:checked]:border-[var(--ink)]">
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
            <span>
              <b>{e.title}</b>
              <span className="block text-sm text-muted">
                {e.board ? `Banca ${e.board} · ` : ""}prova em {br(e.examDate)} · edital pronto, com assuntos e prioridades
              </span>
            </span>
          </label>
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
