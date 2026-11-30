"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowRight, Check, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { finishSession, updateTopic } from "@/lib/data/actions";
import { useToast } from "@/components/toast";
import type { RevKey } from "@/domain/plan";

/** Botões de uma atividade: Concluir (estudo e revisão) e Começar. */
export function ActivityActions({ kind, topicId, rev, startHref }: { kind: string; topicId: string | null; rev?: RevKey; startHref: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const canFinish = topicId && (kind === "estudo" || kind === "revisao");

  function finish() {
    if (!topicId) return;
    start(async () => {
      const r =
        kind === "estudo"
          ? await finishSession({ topicId, steps: [true, true, true], questions: 0, correct: 0 })
          : await updateTopic(topicId, { [rev ?? "rev_24h"]: true });
      toast(r.ok ? (kind === "estudo" ? "Assunto marcado como estudado. ✓" : "Revisão feita. ✓") : r.message);
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="flex shrink-0 gap-2">
      {canFinish && (
        <button
          type="button"
          onClick={finish}
          disabled={pending}
          className="btn border-[color-mix(in_srgb,var(--good)_35%,transparent)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)] text-sm text-good"
        >
          <Check aria-hidden className="size-4" /> {pending ? "Salvando…" : "Concluir"}
        </button>
      )}
      <Link href={startHref} className="btn-primary px-4 py-2 text-sm">
        Começar <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}

/** Aviso de que o edital não cabe até a prova. "Entendi" esconde até a conta mudar. */
export function ShortfallNote({ weekly, included, pending, signature }: { weekly: string; included: number; pending: number; signature: string }) {
  const key = "jornada-aviso-ok";
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(key);
    } catch {}
    // localStorage só existe no navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(seen === signature);
  }, [signature]);
  if (hidden) return null;
  return (
    <section className="paper-card flex gap-4 border-[color-mix(in_srgb,var(--marker)_70%,transparent)]" aria-labelledby="falta-t">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--marker)_20%,transparent)]">
        <TriangleAlert aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 id="falta-t" className="font-bold">
          Com o seu tempo, o edital não termina até a prova
        </h2>
        <p className="text-sm text-muted">
          Com {weekly} por semana, entram{" "}
          <b className="text-[var(--text)]">
            {included} de {pending} assuntos
          </b>
          . O plano deu mais espaço às partes que mais valem na prova e, em cada uma, você avança do primeiro assunto em diante, sem pular o básico: o
          que fica de fora é o final de cada parte.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/jornada/tempo" className="btn-primary px-4 py-2 text-sm">
            <SlidersHorizontal aria-hidden className="size-4" /> Aumentar meu tempo
          </Link>
          <button
            type="button"
            className="btn text-sm"
            onClick={() => {
              try {
                localStorage.setItem(key, signature);
              } catch {}
              setHidden(true);
            }}
          >
            Entendi
          </button>
        </div>
      </div>
    </section>
  );
}
