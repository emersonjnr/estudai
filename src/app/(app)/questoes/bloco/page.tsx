import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { loadBlock } from "@/lib/data/questions";
import { Runner } from "./runner";

export const metadata: Metadata = { title: "Resolver questões" };

export default function BlocoPage({ searchParams }: PageProps<"/questoes/bloco">) {
  return (
    <Suspense fallback={<p className="text-muted">Separando as questões…</p>}>
      <Bloco searchParams={searchParams} />
    </Suspense>
  );
}

async function Bloco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const ids = (typeof sp.ids === "string" ? sp.ids : "").split(",").filter((s) => /^[0-9a-f-]{36}$/i.test(s));
  const { questions, favorites } = await loadBlock(ids);
  if (!questions.length) {
    return (
      <section className="paper-card flex flex-col gap-3">
        <p>Não encontrei as questões deste bloco. Monte um bloco novo.</p>
        <Link href="/questoes" className="btn-primary self-start">
          Voltar para Questões
        </Link>
      </section>
    );
  }
  // key: bloco novo (outros ids) recomeça o placar.
  return <Runner key={ids.join(",")} questions={questions} initialFavorites={favorites} />;
}
