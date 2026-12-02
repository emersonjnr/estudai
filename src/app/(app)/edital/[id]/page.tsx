import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTopic } from "@/lib/data/queries";
import { accuracyByTopic, revisionDates, WEAK_THRESHOLD } from "@/domain/study";
import { levelFromStability } from "@/domain/srs";
import { TopicControls } from "./topic-controls";
import { NotesEditor } from "./notes-editor";
import { CardsPanel } from "./cards-panel";
import { NotesToCards } from "./notes-to-cards";
import { PrimerCard } from "./primer-card";
import { LessonCard } from "./lesson-card";
import { getPrimerFor } from "@/lib/data/primers";
import { QuestionsButton } from "./questions-button";
import { baseLessonNav } from "@/lib/data/base-view";

export default function TopicPage({ params, searchParams }: PageProps<"/edital/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo o caderno…</p>}>
      <Topic params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Topic({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const fromJourney = (await searchParams).primeiro === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ topic, notes, cards, sessions }, primerInfo] = await Promise.all([getTopic(id), getPrimerFor(id)]);
  if (!topic) notFound();
  const baseNav = await baseLessonNav(topic.topic_id ?? null);
  const isNew = !topic.first_session_on;
  // Questões reais das provas anteriores ligadas a este assunto do edital.

  const acc = accuracyByTopic(sessions).get(topic.id);
  const revs = revisionDates(topic.first_session_on);
  const cardsView = cards.map((c) => ({
    ...c,
    level: c.srs ? levelFromStability((c.srs as { stability?: number }).stability ?? 0) : 0,
  }));

  return (
    <>
      <nav>
        <Link href={baseNav ? `/base/${baseNav.course.slug}` : "/edital"} className="font-semibold text-ink underline">
          ← {baseNav ? baseNav.course.title : "Meu Edital"}
        </Link>
      </nav>
      {baseNav && (
        <section className="paper-card flex flex-wrap items-center justify-between gap-3 py-3" aria-label="Navegação do curso base">
          <span className="text-sm">
            <b>Curso base · {baseNav.course.title}</b>
            <span className="text-muted">
              {" "}
              · lição {baseNav.index} de {baseNav.total} · {baseNav.done} feitas
            </span>
          </span>
          <span className="flex gap-2">
            {baseNav.prev && (
              <Link href={`/edital/${baseNav.prev}`} className="btn px-3 py-1.5 text-sm">
                ← Anterior
              </Link>
            )}
            {baseNav.next && (
              <Link href={`/edital/${baseNav.next}?primeiro=1`} className="btn-primary px-3 py-1.5 text-sm">
                Próxima lição →
              </Link>
            )}
          </span>
        </section>
      )}
      <header>
        <p className="text-sm text-muted">{topic.user_parts?.name}</p>
        <h1 className="font-hand text-3xl leading-tight text-ink">{topic.title}</h1>
        <p className="text-sm">
          {acc?.pct != null ? (
            <>
              <b>{Math.round(acc.pct * 100)}% de acerto</b> em {acc.q} questões
              {acc.pct < WEAK_THRESHOLD && <span className="font-bold text-bad"> · ⚠️ ponto fraco</span>}
            </>
          ) : (
            <span className="text-muted">Ainda sem questões neste assunto.</span>
          )}
        </p>
      </header>

      {/* Aula guiada pronta: ela é o passo 0. Senão, o primeiro contato + a oferta da aula completa. */}
      {primerInfo?.lesson ? (
        <LessonCard
          userTopicId={topic.id}
          topicId={topic.topic_id ?? null}
          title={topic.title}
          initial={primerInfo.lesson}
          grounded={primerInfo.lessonGrounded}
          highlight={isNew || fromJourney}
        />
      ) : (
        (isNew || fromJourney || primerInfo?.primer) &&
        primerInfo && (
          <>
            <PrimerCard
              userTopicId={topic.id}
              topicId={topic.topic_id ?? null}
              title={topic.title}
              initial={primerInfo.primer}
              grounded={primerInfo.grounded}
              canGenerate={!!primerInfo.topicId}
              highlight={isNew || fromJourney}
            />
            {primerInfo.topicId && (
              <LessonCard
                userTopicId={topic.id}
                topicId={topic.topic_id ?? null}
                title={topic.title}
                initial={null}
                grounded={false}
                highlight={false}
              />
            )}
          </>
        )
      )}

      {/* Sem aula nem primeiro contato na tela: as questões (reais + inéditas) continuam a um clique. */}
      {!primerInfo?.lesson && !((isNew || fromJourney || primerInfo?.primer) && primerInfo) && (
        <section className="paper-card flex flex-col gap-2" aria-label="Questões do assunto">
          <QuestionsButton userTopicId={topic.id} topicId={topic.topic_id ?? null} />
        </section>
      )}

      <TopicControls topic={topic} revs={revs} />

      <section className="paper-card flex flex-col gap-2" aria-labelledby="cad-t">
        <h2 id="cad-t" className="text-lg font-bold">
          📓 Meu caderno
        </h2>
        <p className="text-sm text-muted">
          Escreva com suas palavras só o que caiu nas questões. Modelo para cada erro: <b>Tema · Regra certa · Minha pegadinha · Macete</b>.
        </p>
        <NotesEditor topicId={topic.id} initialHtml={notes} />
        <NotesToCards topicId={topic.id} />
      </section>

      <CardsPanel topicId={topic.id} cards={cardsView} />
    </>
  );
}
