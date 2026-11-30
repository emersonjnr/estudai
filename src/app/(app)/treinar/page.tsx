import Link from "next/link";
import { Suspense } from "react";
import { getEdital, getTrainingCards, type CardFilter } from "@/lib/data/queries";
import { Trainer } from "./trainer";
import { Layers } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export default function TreinarPage({ searchParams }: PageProps<"/treinar">) {
  return (
    <Suspense fallback={<p className="text-muted">Separando seus cards…</p>}>
      <Treinar searchParams={searchParams} />
    </Suspense>
  );
}

async function Treinar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const filter: CardFilter | null = one("assunto")
    ? { scope: "assunto", id: one("assunto") }
    : one("parte")
      ? { scope: "parte", id: one("parte") }
      : one("escopo") === "todos"
        ? { scope: "todos" }
        : one("escopo") === "hoje"
          ? { scope: "hoje" }
          : null;

  if (filter) {
    const cards = await getTrainingCards(filter);
    const queue = cards.map((c) => ({
      id: c.id,
      type: c.type,
      question: c.question,
      answer: c.answer,
      options: c.options,
      correctIndex: c.correct_index,
      explanation: c.explanation,
      topic: c.user_topics.title,
    }));
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <Trainer cards={queue} />
      </div>
    );
  }

  const { parts, topics, cards } = await getEdital();
  const now = new Date();
  const due = cards.filter((c) => new Date(c.due) <= now).length;
  const withCards = new Set(cards.map((c) => c.user_topic_id));

  return (
    <>
      <PageHero
        overlap
        eyebrow="Flashcards · repetição espaçada"
        icon={Layers}
        title={
          <>
            {due} {due === 1 ? "card" : "cards"} <span className="text-[var(--marker)]">para hoje</span>
          </>
        }
        subtitle="O que você erra volta logo; o que acerta, volta mais tarde."
      />

      <Link href="/treinar?escopo=hoje" className="paper-card flex items-center justify-between">
        <span>
          <b className="text-xl">Cards de hoje</b>
          <span className="block text-sm text-muted">
            {due ? "Bora manter a memória fresquinha!" : "Nada para hoje. 🎉 Pode treinar todos se quiser."}
          </span>
        </span>
        <span className="btn-primary">Revisar agora ({due})</span>
      </Link>

      <div className="grid gap-3">
        <Link href="/treinar?escopo=todos" className="btn text-center">
          Treinar todos os cards ({cards.length})
        </Link>
        <form action="/treinar" className="paper-card flex flex-col gap-2">
          <label className="font-bold" htmlFor="tp">
            Por parte do edital
          </label>
          <div className="flex gap-2">
            <select id="tp" name="parte" className="field min-w-0 flex-1 py-2 text-base">
              {parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button className="btn">Ir</button>
          </div>
        </form>
        <form action="/treinar" className="paper-card flex flex-col gap-2">
          <label className="font-bold" htmlFor="ta">
            Por assunto
          </label>
          <div className="flex gap-2">
            <select id="ta" name="assunto" className="field min-w-0 flex-1 py-2 text-base">
              {topics
                .filter((t) => withCards.has(t.id))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </select>
            <button className="btn">Ir</button>
          </div>
        </form>
      </div>
    </>
  );
}
