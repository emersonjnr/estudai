"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { archiveExam, switchExam } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

export function ExamRowActions({ id, current, archived }: { id: string; current: boolean; archived: boolean }) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const router = useRouter();

  if (archived)
    return (
      <button
        className="btn py-1 text-sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await switchExam(id);
            toast(r.message ?? "");
            if (r.ok) router.push("/edital");
          })
        }
      >
        Voltar a estudar
      </button>
    );

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      {!current && (
        <button
          className="btn py-1 text-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await switchExam(id);
              toast(r.message ?? "");
              if (r.ok) router.push("/");
            })
          }
        >
          Abrir
        </button>
      )}
      {!confirm ? (
        <button className="text-xs text-muted underline" onClick={() => setConfirm(true)}>
          Arquivar
        </button>
      ) : (
        <button className="text-xs font-bold text-bad underline" disabled={pending} onClick={() => start(async () => toast((await archiveExam(id)).message ?? ""))}>
          Confirmar arquivar
        </button>
      )}
    </div>
  );
}
