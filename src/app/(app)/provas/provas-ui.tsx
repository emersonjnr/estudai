"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Play, Search } from "lucide-react";
import { startAreaBlock } from "./actions";
import { useToast } from "@/components/toast";
import type { PastExam } from "@/lib/data/past-exams";

export function AreaStart({ area, label, count, highlight }: { area: string; label: string; count: number; highlight: boolean }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await startAreaBlock(area);
          if (r && !r.ok) toast(r.message);
        })
      }
      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left ${highlight ? "border-[var(--ink)] bg-soft" : "border-[var(--rule)]"}`}
    >
      <span>
        <b className="block">{label}</b>
        <span className="text-xs text-muted">{count.toLocaleString("pt-BR")} questões</span>
      </span>
      <span className="btn-primary px-3 py-1.5 text-sm">
        <Play aria-hidden className="size-4" /> {pending ? "…" : "Treinar"}
      </span>
    </button>
  );
}

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ExamList({ exams }: { exams: PastExam[] }) {
  const [q, setQ] = useState("");
  const [board, setBoard] = useState("");
  const boards = useMemo(() => [...new Set(exams.map((e) => e.board).filter(Boolean))].sort() as string[], [exams]);
  const list = exams.filter((e) => (!board || e.board === board) && (!q || fold(`${e.cargo} ${e.org} ${e.year}`).includes(fold(q))));
  return (
    <section className="paper-card flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Procurar prova</span>
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cargo, órgão ou ano"
            className="field w-full py-2 pl-9 text-base"
          />
        </label>
        <select className="field py-2 text-base" value={board} onChange={(e) => setBoard(e.target.value)} aria-label="Banca">
          <option value="">Todas as bancas</option>
          {boards.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
      <ul className="flex flex-col divide-y divide-[var(--rule)]">
        {list.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <b className="block">{e.cargo ?? e.title}</b>
              <span className="text-xs text-muted">{[e.board, e.year, e.org, `${e.questions} questões`].filter(Boolean).join(" · ")}</span>
            </span>
            <Link href={`/provas/bloco?prova=${e.id}`} className="btn shrink-0 text-sm">
              Fazer a prova
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="py-2 text-sm text-muted">Nenhuma prova encontrada.</li>}
      </ul>
    </section>
  );
}
