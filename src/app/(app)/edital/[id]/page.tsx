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

export default function TopicPage({ params }: PageProps<"/edital/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo o caderno…</p>}>
      <Topic params={params} />
    </Suspense>
  );
}

async function Topic({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { topic, notes, cards, sessions } = await getTopic(id);
  if (!topic) notFound();

  const acc = accuracyByTopic(sessions).get(topic.id);
  const revs = revisionDates(topic.first_session_on);
  const cardsView = cards.map((c) => ({
    ...c,
    level: c.srs ? levelFromStability((c.srs as { stability?: number }).stability ?? 0) : 0,
  }));

  return (
    <>
      <nav>
        <Link href="/edital" className="font-semibold text-ink underline">
          ← Meu Edital
        </Link>
      </nav>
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
