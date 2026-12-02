"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CirclePlay, Plus, Undo2, Zap } from "lucide-react";
import { useToast } from "@/components/toast";
import { addCourse, markCourseDone, reopenCourse, startCourseTest } from "../actions";

export function CourseActions({
  slug,
  inTrail,
  allDone,
  mastered,
  nextHref,
}: {
  slug: string;
  inTrail: boolean;
  allDone: boolean;
  mastered: boolean;
  nextHref: string | null;
}) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const run = (fn: () => Promise<{ ok: boolean; message?: string } | undefined | void>) =>
    start(async () => {
      const r = await fn();
      if (r && "message" in r && r.message) toast(r.message);
    });

  if (!inTrail)
    return (
      <section className="paper-card flex flex-wrap items-center gap-2">
        <p className="w-full text-sm">Este curso não está na sua trilha. Adicione para estudar as lições e ele entrar no seu plano.</p>
        <button type="button" className="btn-primary" disabled={pending} onClick={() => run(() => addCourse(slug))}>
          <Plus aria-hidden className="size-4" /> Adicionar à minha trilha
        </button>
        <button type="button" className="btn" disabled={pending} onClick={() => run(() => startCourseTest(slug))}>
          <Zap aria-hidden className="size-4" /> Teste rápido (5 questões)
        </button>
      </section>
    );

  return (
    <section className="paper-card flex flex-col gap-3">
      {allDone ? (
        <p className="font-semibold text-good">{mastered ? "Curso marcado como concluído (você já sabia). ✓" : "Curso concluído. ✓"}</p>
      ) : (
        <p className="text-sm">
          As lições entram no seu plano logo antes dos assuntos que dependem delas. Se você já domina o conteúdo, faça o teste rápido: acertando 4 de
          5, pode pular.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {nextHref && (
          <Link href={nextHref} className="btn-primary">
            <CirclePlay aria-hidden className="size-4" /> {allDone ? "Rever" : "Começar a próxima lição"}
          </Link>
        )}
        {!allDone && (
          <button type="button" className="btn" disabled={pending} onClick={() => run(() => startCourseTest(slug))}>
            <Zap aria-hidden className="size-4" /> Teste rápido (5 questões)
          </button>
        )}
        {!allDone &&
          (confirm ? (
            <button type="button" className="btn font-bold" disabled={pending} onClick={() => run(() => markCourseDone(slug))}>
              Confirmar: já sei este curso
            </button>
          ) : (
            <button type="button" className="text-sm underline" onClick={() => setConfirm(true)}>
              Já sei, marcar como concluído
            </button>
          ))}
        {mastered && (
          <button type="button" className="btn text-sm" disabled={pending} onClick={() => run(() => reopenCourse(slug))}>
            <Undo2 aria-hidden className="size-4" /> Quero fazer o curso mesmo assim
          </button>
        )}
      </div>
    </section>
  );
}
