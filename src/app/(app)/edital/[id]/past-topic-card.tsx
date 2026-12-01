"use client";

import Link from "next/link";
import { useTransition } from "react";
import { FileClock, Play } from "lucide-react";
import { startTopicPastBlock } from "../../provas/actions";
import { useToast } from "@/components/toast";

/** "Questões de provas reais deste assunto": as questões das provas anteriores ligadas ao assunto do edital. */
export function PastTopicCard({ topicId, count, label, filterHref }: { topicId: string; count: number; label: string; filterHref: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <section className="paper-card flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <FileClock aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div>
          <h2 className="font-bold">Questões de provas reais deste assunto</h2>
          <p className="text-sm text-muted">
            {count.toLocaleString("pt-BR")} questões de concursos anteriores · {label}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-primary text-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await startTopicPastBlock(topicId);
              if (r && !r.ok) toast(r.message);
            })
          }
        >
          <Play aria-hidden className="size-4" /> {pending ? "Separando…" : `Treinar ${Math.min(10, count)} questões`}
        </button>
        <Link href={filterHref} className="btn text-sm">
          Filtrar estas questões
        </Link>
      </div>
    </section>
  );
}
