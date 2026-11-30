import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { loadPastBlock } from "@/lib/data/past-exams";
import { Runner } from "../../questoes/bloco/runner";
import { analyzePastText, answerPastQuestion } from "../actions";

export const metadata: Metadata = { title: "Prova anterior" };

export default function PastBlockPage({ searchParams }: PageProps<"/provas/bloco">) {
  return (
    <Suspense fallback={<p className="text-muted">Separando as questões…</p>}>
      <Block searchParams={searchParams} />
    </Suspense>
  );
}

async function Block({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const uuid = /^[0-9a-f-]{36}$/i;
  const examId = typeof sp.prova === "string" && uuid.test(sp.prova) ? sp.prova : undefined;
  const ids = typeof sp.ids === "string" ? sp.ids.split(",").filter((s) => uuid.test(s)) : [];
  const questions = await loadPastBlock(examId ? { examId } : { ids });
  if (!questions.length) {
    return (
      <section className="paper-card flex flex-col gap-3">
        <p>Não encontrei as questões. Escolha de novo.</p>
        <Link href="/provas" className="btn-primary self-start">
          Voltar às provas anteriores
        </Link>
      </section>
    );
  }
  return (
    <Runner
      key={examId ?? ids.join(",")}
      mode="provas"
      questions={questions}
      initialFavorites={[]}
      answer={answerPastQuestion}
      analyze={analyzePastText}
    />
  );
}
