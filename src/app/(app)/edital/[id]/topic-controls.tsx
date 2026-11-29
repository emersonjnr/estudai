"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteTopic, updateTopic } from "@/lib/data/actions";
import { PRIORITY, STATUS, type Priority, type TopicStatus, type UserTopic } from "@/lib/data/types";
import { useToast } from "@/components/toast";

const br = (iso: string) => iso.split("-").reverse().slice(0, 2).join("/");

export function TopicControls({ topic, revs }: { topic: UserTopic; revs: { r1: string; r7: string; r30: string } | null }) {
  const [state, setOptimistic] = useOptimistic(topic, (cur, patch: Partial<UserTopic>) => ({ ...cur, ...patch }));
  const [pending, start] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const toast = useToast();

  const patch = (p: Partial<Pick<UserTopic, "status" | "priority" | "rev_24h" | "rev_7d" | "rev_30d">>) =>
    start(async () => {
      setOptimistic(p);
      const r = await updateTopic(topic.id, p);
      if (!r.ok) toast(r.message);
    });

  return (
    <section className="paper-card flex flex-col gap-4" aria-label="Situação do assunto">
      <div className="flex flex-col gap-2">
        <span className="font-bold">Como está este assunto?</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(STATUS) as TopicStatus[]).map((s) => (
            <button
              key={s}
              aria-pressed={state.status === s}
              onClick={() => patch({ status: s })}
              className={`rounded-xl border-2 p-2 text-sm font-semibold ${state.status === s ? "border-[var(--ink)] bg-[color-mix(in_srgb,var(--ink)_12%,transparent)]" : "border-[var(--rule)]"}`}
            >
              {STATUS[s].icon} {STATUS[s].label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 font-bold">
        Prioridade
        <select
          className="field py-2 text-base"
          value={state.priority ?? ""}
          onChange={(e) => patch({ priority: (e.target.value || null) as Priority | null })}
        >
          <option value="">Sem prioridade</option>
          {(Object.keys(PRIORITY) as Priority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY[p]}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-2">
        <span className="font-bold">Carimbos de revisão</span>
        {!revs && <span className="text-sm text-muted">As datas aparecem depois da 1ª sessão de estudo deste assunto.</span>}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["rev_24h", "24 horas", revs?.r1],
              ["rev_7d", "7 dias", revs?.r7],
              ["rev_30d", "30 dias", revs?.r30],
            ] as const
          ).map(([k, label, date]) => (
            <button
              key={k}
              aria-pressed={state[k]}
              onClick={() => patch({ [k]: !state[k] })}
              className={`rounded-xl border-2 p-2 text-center text-sm ${state[k] ? "border-[var(--good)] font-bold text-good" : "border-dashed border-[var(--rule)]"}`}
            >
              {state[k] ? "✅" : "⬜"} {label}
              {date && <span className="block text-xs text-muted">{br(date)}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        {!confirmDelete ? (
          <button className="text-sm text-muted underline" onClick={() => setConfirmDelete(true)}>
            Apagar assunto
          </button>
        ) : (
          <span className="flex items-center gap-2 text-sm">
            Apagar com caderno e cards?
            <button className="btn py-1 text-bad" disabled={pending} onClick={() => start(async () => void (await deleteTopic(topic.id)))}>
              Sim, apagar
            </button>
            <button className="underline" onClick={() => setConfirmDelete(false)}>
              Não
            </button>
          </span>
        )}
      </div>
    </section>
  );
}
