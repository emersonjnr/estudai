"use client";

import { useState, useTransition } from "react";
import { setExamDate } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

const br = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Data da prova do concurso do aluno: definir quando o edital ainda não marcou, mudar ou tirar.
 * `min` = amanhã (a data é validada de novo no servidor).
 */
export function ExamDateForm({ id, date, min, compact = false }: { id: string; date: string | null; min: string; compact?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(date ?? "");
  const [pending, start] = useTransition();
  const toast = useToast();

  const save = (v: string) =>
    start(async () => {
      const r = await setExamDate(id, v);
      toast(r.message ?? "");
      if (r.ok) setEditing(false);
    });

  if (!editing)
    return (
      <span className={compact ? "text-sm text-muted" : "text-sm"}>
        {compact && <>Prova: {date ? br(date) : "data a definir"} · </>}
        <button type="button" className="font-semibold underline" onClick={() => setEditing(true)}>
          {date ? "Mudar data" : "Definir data da prova"}
        </button>
      </span>
    );

  return (
    <form
      className="flex flex-wrap items-center gap-2 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        save(value);
      }}
    >
      <label className="sr-only" htmlFor={`data-${id}`}>
        Data da prova
      </label>
      <input
        id={`data-${id}`}
        type="date"
        className="field py-1"
        min={min}
        value={value}
        required
        onChange={(e) => setValue(e.target.value)}
        disabled={pending}
      />
      <button className="btn-primary py-1" disabled={pending || !value}>
        Salvar
      </button>
      {date && (
        <button type="button" className="text-xs text-muted underline" disabled={pending} onClick={() => save("")}>
          Ainda sem data
        </button>
      )}
      <button type="button" className="text-xs text-muted underline" disabled={pending} onClick={() => setEditing(false)}>
        Cancelar
      </button>
    </form>
  );
}
