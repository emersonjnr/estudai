"use client";

import { useState, useTransition } from "react";
import { Play } from "lucide-react";
import { startBlock } from "./actions";
import type { BlockMode } from "@/domain/question-block";
import { useToast } from "@/components/toast";

/** Botão que sorteia um bloco (mistura, erradas, favoritas). */
export function StartButton({ mode, label, className = "btn-primary" }: { mode: BlockMode; label: string; className?: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await startBlock(mode, null);
          if (r && !r.ok) toast(r.message);
        })
      }
    >
      <Play aria-hidden className="size-4" /> {pending ? "Separando…" : label}
    </button>
  );
}

/** Escolher parte ou assunto e começar. */
export function FilterStart({
  mode,
  label,
  options,
}: {
  mode: "parte" | "assunto";
  label: string;
  options: { id: string; name: string; count: number; group?: string }[];
}) {
  const [id, setId] = useState(options.find((o) => o.count > 0)?.id ?? "");
  const [pending, start] = useTransition();
  const toast = useToast();
  const groups = [...new Set(options.map((o) => o.group ?? ""))];
  return (
    <div className="flex flex-col gap-2">
      <label className="font-bold" htmlFor={`f-${mode}`}>
        {label}
      </label>
      <div className="flex gap-2">
        <select id={`f-${mode}`} className="field min-w-0 flex-1 py-2 text-base" value={id} onChange={(e) => setId(e.target.value)}>
          {groups.map((g) =>
            g ? (
              <optgroup key={g} label={g}>
                {options
                  .filter((o) => o.group === g)
                  .map((o) => (
                    <option key={o.id} value={o.id} disabled={!o.count}>
                      {o.name} ({o.count})
                    </option>
                  ))}
              </optgroup>
            ) : (
              options.map((o) => (
                <option key={o.id} value={o.id} disabled={!o.count}>
                  {o.name} ({o.count})
                </option>
              ))
            ),
          )}
        </select>
        <button
          type="button"
          className="btn-dark"
          disabled={pending || !id}
          onClick={() =>
            start(async () => {
              const r = await startBlock(mode, id);
              if (r && !r.ok) toast(r.message);
            })
          }
        >
          {pending ? "…" : "Ir"}
        </button>
      </div>
    </div>
  );
}
