import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { log } from "@/lib/log";
import { StartForm, type CatalogExam } from "./start-form";

export const metadata: Metadata = { title: "Começar" };

export default function ComecarPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 p-5">
      <header>
        <h1 className="font-hand text-4xl text-ink">Vamos montar seu plano ✏️</h1>
        <p className="text-lg">São 3 passos rapidinhos. Dá para mudar tudo depois.</p>
      </header>
      <Suspense fallback={<p className="text-muted">Carregando os concursos…</p>}>
        <Catalog />
      </Suspense>
    </main>
  );
}

/** Ordem na tela: inscrições abertas → previstos → encerrados/realizados. */
const ORDER: Record<string, number> = {
  inscricoes_abertas: 0,
  previsto: 1,
  inscricoes_encerradas: 2,
  prova_realizada: 3,
  homologado: 4,
};

async function Catalog() {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("exams")
    .select(
      "id, title, exam_date, situation, registration_end, vacancies, salary_cents, structure_status, template_exam_id, note, exam_parts(count), exam_boards(name), positions!inner(name, careers!inner(slug))",
    )
    .eq("positions.careers.slug", "educacao")
    .neq("situation", "cancelado");
  if (error) log.error("onboarding.catalog_query", { user: userId, code: error.code });

  const exams: CatalogExam[] = (data ?? [])
    .map((e) => ({
      id: e.id as string,
      title: e.title as string,
      examDate: (e.exam_date as string | null) ?? null,
      situation: e.situation as string,
      registrationEnd: (e.registration_end as string | null) ?? null,
      vacancies: (e.vacancies as number | null) ?? null,
      salaryCents: (e.salary_cents as number | null) ?? null,
      provisional: e.structure_status === "provisoria",
      structure: ((e.exam_parts as unknown as { count: number }[] | null)?.[0]?.count ?? 0) > 0 ? ("propria" as const) : e.template_exam_id ? ("modelo" as const) : ("nenhuma" as const),
      note: (e.note as string | null) ?? null,
      board: (e.exam_boards as unknown as { name: string } | null)?.name ?? null,
    }))
    .sort((a, b) => (ORDER[a.situation] ?? 9) - (ORDER[b.situation] ?? 9) || (b.examDate ?? "").localeCompare(a.examDate ?? ""));

  return <StartForm exams={exams} loadError={!!error} />;
}
