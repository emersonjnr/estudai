import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileClock } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { PageHero } from "@/components/page-hero";
import { ReviewPast } from "./review-ui";

export const metadata: Metadata = { title: "Revisar provas anteriores" };

export default function Page() {
  return (
    <>
      <Link href="/admin" className="font-semibold text-ink underline">
        ← Admin
      </Link>
      <PageHero
        overlap
        eyebrow="Administração"
        icon={FileClock}
        title="Provas anteriores: revisar"
        subtitle="Questões reais sem gabarito oficial, respondidas pela IA, e questões que vieram incompletas do PDF. Só as aprovadas aparecem para os alunos."
      />
      <Suspense fallback={<p className="paper-card text-muted">Carregando…</p>}>
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  const { db } = await requireAdmin();
  const [{ data }, { count: ready }, { count: pending }] = await Promise.all([
    db
      .from("source_questions")
      .select(
        "id, number, stem, options, correct_index, answer_source, answer_confidence, explanation, support_text, auto_check, source_exams!inner(title)",
      )
      .eq("review_status", "rascunho")
      .eq("annulled", false)
      .order("answer_confidence", { ascending: true, nullsFirst: false })
      .limit(40),
    db.from("source_questions").select("id", { count: "exact", head: true }).eq("review_status", "aprovada"),
    db.from("source_questions").select("id", { count: "exact", head: true }).eq("review_status", "rascunho").eq("annulled", false),
  ]);
  return (
    <div className="flex flex-col gap-3">
      <p className="paper-card text-sm">
        <b>{ready ?? 0}</b> questões prontas para os alunos · <b>{pending ?? 0}</b> esperando revisão (mostrando as 40 de menor confiança).
      </p>
      <ReviewPast
        items={(data ?? []).map((q) => ({
          id: q.id as string,
          exam: (q.source_exams as unknown as { title: string }).title,
          number: q.number as number,
          stem: q.stem as string,
          options: q.options as string[],
          correct: (q.correct_index as number | null) ?? null,
          source: (q.answer_source as string | null) ?? null,
          confidence: (q.answer_confidence as number | null) ?? null,
          explanation: (q.explanation as string | null) ?? null,
          check:
            (q.auto_check as {
              letra: string | null;
              confianca: number | null;
              concorda: boolean;
              problema: string | null;
              depende_de_imagem: boolean | null;
            } | null) ?? null,
        }))}
      />
    </div>
  );
}
