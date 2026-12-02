import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getQuestionBank, loadBlock } from "@/lib/data/questions";
import { loadPastBlock } from "@/lib/data/past-exams";
import { parseMixed } from "@/domain/question-block";
import { courseBySlug } from "@/domain/base-courses";
import { analyzePastText, answerPastQuestion } from "../../provas/actions";
import { Runner, type RunnerQuestion } from "./runner";

export const metadata: Metadata = { title: "Resolver questões" };

export default function BlocoPage({ searchParams }: PageProps<"/questoes/bloco">) {
  return (
    <Suspense fallback={<p className="text-muted">Separando as questões…</p>}>
      <Bloco searchParams={searchParams} />
    </Suspense>
  );
}

/**
 * Bloco de questões: inéditas (id) e, no bloco misto, questões de provas anteriores ("p" + id), na ordem da URL.
 * `t` = assunto do edital (catálogo): as questões de prova entram no progresso desse assunto.
 */
async function Bloco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const items = parseMixed(typeof sp.ids === "string" ? sp.ids : "");
  const course = typeof sp.curso === "string" ? courseBySlug(sp.curso) : null;
  const topicId = typeof sp.t === "string" && /^[0-9a-f-]{36}$/i.test(sp.t) ? sp.t : null;
  const bancoIds = items.filter((x) => x.kind === "banco").map((x) => x.id);
  const pastIds = items.filter((x) => x.kind === "provas").map((x) => x.id);
  const [{ questions: banco, favorites }, past, bank] = await Promise.all([
    bancoIds.length ? loadBlock(bancoIds) : Promise.resolve({ questions: [], favorites: [] as string[] }),
    pastIds.length ? loadPastBlock({ ids: pastIds }) : Promise.resolve([]),
    topicId && pastIds.length ? getQuestionBank() : Promise.resolve(null),
  ]);
  const topic = topicId ? bank?.topicInfo.get(topicId) : undefined;
  const byId = new Map<string, RunnerQuestion>([
    ...banco.map((q) => [`b${q.id}`, { ...q, origin: "banco" as const }] as const),
    ...past.map(
      (q) =>
        [`p${q.id}`, { ...q, origin: "provas" as const, ...(topic ? { userTopicId: topic.userTopicId, topicTitle: topic.title } : {}) }] as const,
    ),
  ]);
  const questions = items.flatMap((x) => byId.get(`${x.kind === "banco" ? "b" : "p"}${x.id}`) ?? []);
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
  return (
    <Runner
      key={items.map((x) => x.id).join(",")}
      questions={questions}
      initialFavorites={favorites}
      answerPast={answerPastQuestion}
      analyze={past.length ? analyzePastText : undefined}
      course={course ? { slug: course.slug, title: course.title } : undefined}
    />
  );
}
