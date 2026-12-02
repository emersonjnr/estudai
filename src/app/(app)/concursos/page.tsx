import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { getAccess } from "@/lib/data/access";
import { maxActiveExams } from "@/domain/exam-tabs";
import { ExamRowActions } from "./exam-row-actions";
import { Trophy } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ExamDateForm } from "@/components/exam-date-form";
import { addDays, todayISO } from "@/domain/study";

export const metadata: Metadata = { title: "Meus concursos" };

export default function ConcursosPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando seus concursos…</p>}>
      <Concursos />
    </Suspense>
  );
}

async function Concursos() {
  const { supabase, userId } = await requireUser();
  const [access, { data: exams }] = await Promise.all([
    getAccess(supabase, userId),
    supabase.from("user_exams").select("id, title, exam_date, active, is_current, created_at, exams(kind)").order("created_at", { ascending: false }),
  ]);
  const max = maxActiveExams(access.level);
  const active = (exams ?? []).filter((e) => e.active);
  const archived = (exams ?? []).filter((e) => !e.active);
  const canAdd = active.length < max;

  return (
    <>
      <PageHero
        eyebrow="Concursos"
        icon={Trophy}
        title="Meus concursos"
        subtitle={
          max > 1
            ? `Seu plano permite estudar até ${max} concursos ao mesmo tempo (${active.length} em uso).`
            : "Seu plano permite estudar 1 concurso por vez. Com o IA+ você estuda até 3 ao mesmo tempo."
        }
      />

      <section className="flex flex-col gap-2" aria-label="Estudando">
        {active.map((e) => (
          <article key={e.id} className={`paper-card flex items-center justify-between gap-3 ${e.is_current ? "ring-2 ring-[var(--ink)]" : ""}`}>
            <span>
              <b>{e.title}</b>
              <span className="block">
                <ExamDateForm id={e.id} date={e.exam_date} min={addDays(todayISO(), 1)} compact />
                {e.is_current && <span className="text-sm text-muted"> · aberto agora</span>}
              </span>
              {(e.exams as unknown as { kind: string } | null)?.kind === "trilha" && (
                <span className="mt-1 block text-sm text-muted">
                  Trilha geral, sem edital. Abriu um concurso?{" "}
                  <Link href="/comecar" className="font-semibold text-ink underline">
                    Troque por ele
                  </Link>{" "}
                  e o que você já estudou vai junto.
                </span>
              )}
            </span>
            <ExamRowActions id={e.id} current={e.is_current} archived={false} />
          </article>
        ))}
      </section>

      {canAdd ? (
        <Link href="/comecar?adicionar=1" className="btn-primary text-center">
          + Adicionar outro concurso
        </Link>
      ) : (
        <div className="paper-card flex flex-col gap-2 text-sm">
          <p>Para estudar outro concurso, arquive um destes ou troque o atual.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/comecar" className="btn">
              Trocar o concurso atual
            </Link>
            {max === 1 && (
              <Link href="/assinatura" className="btn">
                Conhecer o IA+
              </Link>
            )}
          </div>
        </div>
      )}

      {archived.length > 0 && (
        <section className="paper-card flex flex-col gap-2" aria-labelledby="arq">
          <h2 id="arq" className="font-bold">
            Arquivados
          </h2>
          <p className="text-sm text-muted">Caderno e cards continuam salvos. Você pode voltar a estudar quando quiser.</p>
          {archived.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-[var(--rule)] p-2 text-sm">
              <span>{e.title}</span>
              <ExamRowActions id={e.id} current={false} archived />
            </div>
          ))}
        </section>
      )}
    </>
  );
}
