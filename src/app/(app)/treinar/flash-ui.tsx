"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Play, Search } from "lucide-react";
import { saveNewCap } from "@/lib/data/actions";
import { NEW_CAP_OPTIONS } from "@/domain/flash";
import { useToast } from "@/components/toast";

/** Teto de cards novos por dia. */
export function NewCapPicker({ cap }: { cap: number | null }) {
  const [value, setValue] = useState(cap);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const opts: (number | null)[] = [...NEW_CAP_OPTIONS, null];
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Cards novos por dia">
      <span className="text-sm font-semibold text-muted">Novos por dia</span>
      {opts.map((o) => (
        <button
          key={String(o)}
          type="button"
          role="radio"
          aria-checked={value === o}
          disabled={pending}
          onClick={() => {
            setValue(o);
            start(async () => {
              const r = await saveNewCap(o);
              if (!r.ok) toast(r.message);
              router.refresh();
            });
          }}
          className={`rounded-full px-3 py-1 text-sm font-semibold ${value === o ? "bg-[var(--btn-dark)] text-white" : "bg-soft"}`}
        >
          {o ?? "Sem teto"}
        </button>
      ))}
    </div>
  );
}

export interface LibraryPart {
  id: string;
  name: string;
  color: string;
  sort: number;
  total: number;
  fresh: number;
  mastered: number;
  today: number;
  topics: { id: string; title: string; count: number }[];
}

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Biblioteca: disciplinas com domínio, novos e assuntos; busca e ordem. */
export function Library({ parts }: { parts: LibraryPart[] }) {
  const [q, setQ] = useState("");
  const [order, setOrder] = useState<"pendentes" | "edital" | "az">("pendentes");
  const list = useMemo(() => {
    const f = fold(q.trim());
    const filtered = parts
      .filter((p) => p.total > 0)
      .map((p) => ({ ...p, topics: f && !fold(p.name).includes(f) ? p.topics.filter((t) => fold(t.title).includes(f)) : p.topics }))
      .filter((p) => !f || fold(p.name).includes(f) || p.topics.length > 0);
    return filtered.sort((a, b) =>
      order === "edital" ? a.sort - b.sort : order === "az" ? a.name.localeCompare(b.name, "pt-BR") : b.today - a.today || a.sort - b.sort,
    );
  }, [parts, q, order]);

  return (
    <div className="flex flex-col gap-3">
      <div className="paper-card flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold">
            Disciplinas <span className="text-muted">{parts.filter((p) => p.total > 0).length}</span>
          </h2>
          <div className="flex gap-1 rounded-full bg-soft p-1" role="radiogroup" aria-label="Ordenar">
            {(
              [
                ["pendentes", "Pendentes"],
                ["edital", "Edital"],
                ["az", "A–Z"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={order === k}
                onClick={() => setOrder(k)}
                className={`rounded-full px-3 py-1 text-sm font-semibold ${order === k ? "bg-[var(--btn-dark)] text-white" : ""}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <label className="relative">
          <span className="sr-only">Buscar disciplina ou assunto</span>
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar disciplina ou assunto…"
            className="field w-full py-2 pl-9 text-base"
          />
        </label>
      </div>

      {list.length === 0 && <p className="paper-card text-sm text-muted">Nada encontrado.</p>}
      {list.map((p) => {
        const pct = p.total ? Math.round((p.mastered / p.total) * 100) : 0;
        return (
          <section key={p.id} className={`paper-card part-${p.color} flex flex-col gap-2`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold">{p.name}</h3>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
                  <div className="part-bar h-full rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-sm">
                  <b className="text-good">{pct}% dominado</b>
                  <span className="text-muted">
                    {" "}
                    · {p.total} {p.total === 1 ? "card" : "cards"} · {p.fresh} {p.fresh === 1 ? "novo" : "novos"}
                  </span>
                </p>
              </div>
              <Link href={`/treinar?parte=${p.id}`} className="btn-primary px-4 py-2 text-sm">
                <Play aria-hidden className="size-4" /> Estudar {p.total}
              </Link>
            </div>
            {p.topics.length > 0 && (
              <details open={!!q}>
                <summary className="cursor-pointer text-sm font-semibold text-ink">Escolher assunto ({p.topics.length})</summary>
                <ul className="mt-2 flex flex-col gap-1 text-sm">
                  {p.topics.map((t) => (
                    <li key={t.id}>
                      <Link href={`/treinar?assunto=${t.id}`} className="flex justify-between gap-2 rounded-lg bg-soft px-3 py-2 hover:underline">
                        <span>{t.title}</span>
                        <span className="shrink-0 text-muted">{t.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
