import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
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

async function Catalog() {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("exams")
    .select("id, title, exam_date, situation, exam_boards(name), positions!inner(name, careers!inner(slug))")
    .eq("positions.careers.slug", "educacao")
    .order("exam_date", { ascending: false });

  const exams: CatalogExam[] = (data ?? []).map((e) => ({
    id: e.id as string,
    title: e.title as string,
    examDate: (e.exam_date as string | null) ?? null,
    board: (e.exam_boards as unknown as { name: string } | null)?.name ?? null,
  }));
  return <StartForm exams={exams} />;
}
