import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { getAccess } from "@/lib/data/access";
import { log } from "@/lib/log";
import { examTab, maxActiveExams } from "@/domain/exam-tabs";
import { todayISO } from "@/domain/study";
import { greetingName } from "@/domain/names";
import { StartForm, type CatalogExam } from "./start-form";
import { Compass } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Escolher concurso" };

export default function ComecarPage({ searchParams }: PageProps<"/comecar">) {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-3 sm:p-5">
      <Suspense fallback={<p className="text-muted">Carregando os concursos…</p>}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, userId } = await requireUser();
  const [{ data, error }, access, { data: mine }, { data: prof }] = await Promise.all([
    supabase
      .from("exams")
      .select(
        "id, kind, title, exam_date, situation, registration_end, vacancies, salary_cents, structure_status, template_exam_id, note, exam_parts(count), exam_boards(name, slug), organizations(city), positions!inner(name, careers!inner(slug, active))",
      )
      .eq("positions.careers.active", true)
      .neq("situation", "cancelado"),
    getAccess(supabase, userId),
    supabase.from("user_exams").select("id").eq("active", true),
    supabase.from("profiles").select("display_name").eq("user_id", userId).maybeSingle(),
  ]);
  if (error) log.error("onboarding.catalog_query", { user: userId, code: error.code });

  const today = todayISO();
  const exams: CatalogExam[] = (data ?? [])
    .map((e) => {
      const board = e.exam_boards as unknown as {
        name: string;
        slug: string;
      } | null;
      return {
        id: e.id as string,
        title: e.title as string,
        examDate: (e.exam_date as string | null) ?? null,
        situation: e.situation as string,
        tab: examTab(e.situation as string, (e.exam_date as string | null) ?? null, today, e.kind as string),
        track: e.kind === "trilha",
        registrationEnd: (e.registration_end as string | null) ?? null,
        vacancies: (e.vacancies as number | null) ?? null,
        salaryCents: (e.salary_cents as number | null) ?? null,
        city: e.kind === "trilha" ? null : ((e.organizations as unknown as { city: string } | null)?.city ?? null),
        provisional: e.structure_status === "provisoria",
        structure:
          ((e.exam_parts as unknown as { count: number }[] | null)?.[0]?.count ?? 0) > 0
            ? ("propria" as const)
            : e.template_exam_id
              ? ("modelo" as const)
              : ("nenhuma" as const),
        note: (e.note as string | null) ?? null,
        board: board && board.slug !== "a-definir" ? board.name : null,
        career: (e.positions as unknown as { careers: { slug: string } }).careers.slug,
      };
    })
    .sort((a, b) => (a.examDate ?? "9999").localeCompare(b.examDate ?? "9999"));

  const activeCount = mine?.length ?? 0;
  const max = maxActiveExams(access.level);
  const first = activeCount === 0;

  return (
    <>
      {!first && (
        <Link href="/concursos" className="font-semibold text-ink underline">
          ← Meus concursos
        </Link>
      )}
      <PageHero
        eyebrow={first ? "Boas-vindas" : "Concursos"}
        icon={Compass}
        title={first ? "Vamos montar o seu plano" : "Escolher concurso"}
        subtitle={first ? "São 3 passos rapidinhos. Dá para mudar tudo depois." : "Escolha a carreira, o concurso e o seu cargo ou componente."}
      />
      <StartForm
        exams={exams}
        loadError={!!error}
        hasCurrent={!first}
        canAdd={activeCount < max}
        maxExams={max}
        preferAdd={sp.adicionar === "1"}
        askName={!greetingName(prof?.display_name as string | null)}
      />
    </>
  );
}
