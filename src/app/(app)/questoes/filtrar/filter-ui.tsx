"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { BookmarkPlus, Play, Trash2 } from "lucide-react";
import { deleteNotebook, saveNotebook, startFiltered } from "./actions";
import { useToast } from "@/components/toast";

/** Resolver o resultado do filtro e salvar como caderno. */
export function ResultActions({ query, total, max }: { query: string; total: number; max: number }) {
  const [pending, start] = useTransition();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const toast = useToast();
  const sizes = [10, 20, max].filter((n, i, a) => n <= max && a.indexOf(n) === i);

  function go(n: number) {
    start(async () => {
      const r = await startFiltered(query, n);
      if (r && !r.ok) toast(r.message);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {sizes.map((n, i) => (
          <button key={n} type="button" disabled={pending || total === 0} onClick={() => go(n)} className={i === 0 ? "btn-primary" : "btn"}>
            <Play aria-hidden className="size-4" /> {pending ? "Separando…" : `Resolver ${Math.min(n, total)}`}
          </button>
        ))}
      </div>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await saveNotebook(name, query);
            if (!r.ok) toast(r.message);
            else {
              setSaved(true);
              setName("");
            }
          });
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Nome do caderno</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            maxLength={60}
            placeholder="Nome do caderno (ex.: Português IBAM)"
            className="field w-full py-2 text-base"
          />
        </label>
        <button type="submit" className="btn" disabled={pending || !name.trim()}>
          <BookmarkPlus aria-hidden className="size-4" /> Salvar filtro como caderno
        </button>
      </form>
      {saved && <p className="text-sm text-good">Caderno salvo. Ele aparece em “Meus cadernos”.</p>}
    </div>
  );
}

export function NotebookItem({ id, name, query, summary }: { id: string; name: string; query: string; summary: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <li className="flex items-center justify-between gap-2 py-2">
      <Link href={`/questoes/filtrar?${query}`} className="min-w-0">
        <b className="block truncate">{name}</b>
        <span className="block truncate text-xs text-muted">{summary}</span>
      </Link>
      <button
        type="button"
        className="btn shrink-0 px-2 py-1.5"
        disabled={pending}
        aria-label={`Apagar o caderno ${name}`}
        onClick={() =>
          start(async () => {
            const r = await deleteNotebook(id);
            if (!r.ok) toast(r.message);
          })
        }
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  );
}
