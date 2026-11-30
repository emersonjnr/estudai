"use client";

import { useState, useTransition } from "react";
import { createExamFromItem, ignoreItem, linkItem, runRadarNow } from "./actions";
import { useToast } from "@/components/toast";

export function RunButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-col gap-1">
      <button className="btn self-start" disabled={pending} onClick={() => start(async () => setMsg((await runRadarNow()).message))}>
        {pending ? "Lendo os sites (leva ~1 min)…" : "🔎 Rodar o radar agora"}
      </button>
      {msg && <p role="status">{msg}</p>}
    </div>
  );
}

export function ItemActions({ itemId, teacher, exams }: { itemId: string; teacher: boolean; exams: { id: string; title: string }[] }) {
  const [examId, setExamId] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  const run = (fn: () => Promise<{ message: string }>) => start(async () => toast((await fn()).message));
  return (
    <div className="mt-1 flex flex-col gap-2">
      {teacher && (
        <button className="btn-primary py-2 text-sm" disabled={pending} onClick={() => run(() => createExamFromItem(itemId))}>
          + Cadastrar no catálogo
        </button>
      )}
      <div className="flex gap-2">
        <select
          className="field min-w-0 flex-1 py-1 text-sm"
          value={examId}
          onChange={(e) => setExamId(e.target.value)}
          aria-label="Concurso do catálogo"
        >
          <option value="">Já está no catálogo? Escolha…</option>
          {exams.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
        <button className="btn py-1 text-sm" disabled={pending || !examId} onClick={() => run(() => linkItem(itemId, examId))}>
          Vincular
        </button>
      </div>
      <button className="self-start text-xs text-muted underline" disabled={pending} onClick={() => run(() => ignoreItem(itemId))}>
        Ignorar
      </button>
    </div>
  );
}
