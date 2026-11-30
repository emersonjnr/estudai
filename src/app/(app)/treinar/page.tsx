import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BarChart3, CalendarDays, Clock, Flame, Layers, Library as LibraryIcon, Play, Sparkles, TriangleAlert, type LucideIcon } from "lucide-react";
import { getTrainingCards, type CardFilter } from "@/lib/data/queries";
import { getFlashDeck } from "@/lib/data/flashcards";
import { addDays } from "@/domain/study";
import { PageHero } from "@/components/page-hero";
import { Trainer } from "./trainer";
import { Library, NewCapPicker } from "./flash-ui";

export const metadata: Metadata = { title: "Flashcards" };

export default function TreinarPage({ searchParams }: PageProps<"/treinar">) {
  return (
    <Suspense fallback={<p className="text-muted">Separando seus cards…</p>}>
      <Treinar searchParams={searchParams} />
    </Suspense>
  );
}

const TABS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "hoje", label: "Hoje", icon: Sparkles },
  { id: "biblioteca", label: "Biblioteca", icon: LibraryIcon },
  { id: "painel", label: "Painel", icon: BarChart3 },
  { id: "dificeis", label: "Difíceis", icon: TriangleAlert },
];
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { ...o, timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

async function Treinar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  // Sessão de treino: filtro na URL → cards → Trainer.
  if (one("assunto") || one("parte") || one("escopo")) {
    let filter: CardFilter;
    if (one("assunto")) filter = { scope: "assunto", id: one("assunto") };
    else if (one("parte")) filter = { scope: "parte", id: one("parte") };
    else if (one("escopo") === "todos") filter = { scope: "todos" };
    else {
      const deck = await getFlashDeck();
      filter = { scope: "ids", ids: one("escopo") === "dificeis" ? deck.hard.map(([id]) => id) : deck.queue.ids };
    }
    const order = filter.scope === "ids" ? new Map(filter.ids!.map((id, i) => [id, i])) : null;
    const cards = await getTrainingCards(filter);
    if (order) cards.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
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

  const tab = TABS.find((t) => t.id === one("aba"))?.id ?? "hoje";
  const d = await getFlashDeck();
  const q = d.queue;
  const n = q.ids.length;
  const maxF = Math.max(1, ...d.forecast.map((f) => f.count));
  const withCards = d.byPart.filter((p) => p.total > 0);
  const maxPart = Math.max(1, ...withCards.map((p) => p.today));

  return (
    <>
      <PageHero
        overlap
        eyebrow={`Flashcards · repetição espaçada · ${d.exam.title}`}
        icon={Layers}
        title={
          <>
            {n} {n === 1 ? "card" : "cards"} <span className="text-[var(--marker)]">para hoje</span>
          </>
        }
        subtitle="O que você erra volta logo; o que acerta, volta mais tarde. As vencidas entram sempre; o teto diário só segura as novas."
        aside={
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ["Vencidas", q.due, "para rever"],
              ["Novas", q.newToday, "inéditas hoje"],
              ["Sequência", d.streak, d.streak === 1 ? "dia" : "dias seguidos"],
            ].map(([l, v, s]) => (
              <div key={String(l)} className="min-w-24 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                <dt className="hero-muted text-[0.65rem] font-bold tracking-wider uppercase">{l}</dt>
                <dd className="text-3xl font-extrabold">{v}</dd>
                <dd className="hero-muted text-xs">{s}</dd>
              </div>
            ))}
          </dl>
        }
      >
        <nav aria-label="Seções dos flashcards" className="mt-3 flex flex-wrap gap-1 rounded-2xl bg-white/10 p-1">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={t.id === "hoje" ? "/treinar" : `/treinar?aba=${t.id}`}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${tab === t.id ? "bg-white text-[#0b1626]" : "text-white"}`}
            >
              <t.icon aria-hidden className="size-4" /> {t.label}
              {t.id === "hoje" && n > 0 && <span className="rounded-full bg-[var(--marker)] px-1.5 text-xs text-black">{n}</span>}
            </Link>
          ))}
        </nav>
      </PageHero>

      {tab === "hoje" && (
        <div className="flex flex-col gap-4">
          <section className="paper-card flex flex-col gap-4" aria-labelledby="fila-t">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex flex-col gap-2">
                <p className="eyebrow text-ink">Sua fila de hoje</p>
                <h2 id="fila-t" className="text-2xl font-extrabold tracking-tight">
                  {n ? `${n} ${n === 1 ? "card para revisar agora" : "cards para revisar agora"}` : "Nada para revisar agora 🎉"}
                </h2>
                <p className="flex items-center gap-1 text-sm text-muted">
                  <Clock aria-hidden className="size-4" /> cerca de {q.minutes} min · {withCards.length}{" "}
                  {withCards.length === 1 ? "matéria" : "matérias"}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {n > 0 ? (
                    <Link href="/treinar?escopo=hoje" className="btn-primary">
                      <Play aria-hidden className="size-4" /> Revisar agora
                    </Link>
                  ) : (
                    <Link href="/treinar?escopo=todos" className="btn">
                      Treinar todos os cards ({d.total})
                    </Link>
                  )}
                  {q.newWaiting > 0 && (
                    <span className="text-sm text-muted">
                      <Flame aria-hidden className="inline size-4 text-[var(--marker)]" /> +{q.newWaiting} novos esperando (teto diário)
                    </span>
                  )}
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-center sm:min-w-72">
                {[
                  ["Vencidas", q.due],
                  ["Novas", q.newToday],
                  ["No baralho", d.total],
                  ["Tempo", `${q.minutes}min`],
                ].map(([l, v]) => (
                  <div key={String(l)} className="rounded-xl bg-soft p-3">
                    <dt className="text-xs font-bold text-muted uppercase">{l}</dt>
                    <dd className="text-2xl font-extrabold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-1 border-t border-[var(--rule)] pt-3">
              <NewCapPicker cap={d.cap} />
              <p className="text-xs text-muted">As vencidas entram sempre; o teto só segura as novas para a fila não explodir.</p>
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="paper-card flex flex-col gap-3" aria-labelledby="dist-t">
              <h2 id="dist-t" className="eyebrow text-muted">
                Fila de hoje por matéria
              </h2>
              {n === 0 && <p className="text-sm text-muted">Fila vazia hoje.</p>}
              <ul className="flex flex-col gap-2">
                {withCards
                  .filter((p) => p.today > 0)
                  .sort((a, b) => b.today - a.today)
                  .map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/treinar?parte=${p.id}`}
                        className="group flex flex-col gap-1"
                        title={`${p.name}: ${p.today} cards hoje. Toque para revisar só esta matéria.`}
                      >
                        <span className="flex justify-between gap-2 text-sm">
                          <span className="group-hover:underline">{p.name}</span>
                          <b>{p.today}</b>
                        </span>
                        <span className="h-2.5 overflow-hidden rounded-full bg-soft" aria-hidden>
                          <span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${(p.today / maxPart) * 100}%` }} />
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
              {n > 0 && <p className="text-xs text-muted">Toque numa matéria para revisar só ela.</p>}
            </section>

            <section className="paper-card flex flex-col gap-3" aria-labelledby="prox-t">
              <div className="flex items-baseline justify-between">
                <h2 id="prox-t" className="eyebrow text-muted">
                  Próximos 7 dias
                </h2>
                <span className="text-sm text-muted">{d.forecast.reduce((s, f) => s + f.count, 0)} revisões</span>
              </div>
              <ol className="flex h-36 items-end gap-2" aria-label="Revisões previstas por dia">
                {d.forecast.map((f, i) => (
                  <li
                    key={f.date}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    title={`${fmt(f.date, { weekday: "long", day: "numeric" })}: ${f.count} revisões`}
                  >
                    <span className="text-xs font-bold">{f.count}</span>
                    <span
                      className={`w-full max-w-10 rounded-t-md ${i === 0 ? "bg-[var(--marker)]" : "bg-[var(--ink)]"}`}
                      style={{ height: `${Math.max(f.count ? 6 : 2, (f.count / maxF) * 100)}%`, opacity: f.count ? 1 : 0.25 }}
                    />
                    <span className="text-[0.65rem] font-bold text-muted uppercase">
                      {i === 0 ? "Hoje" : fmt(f.date, { weekday: "short" }).replace(".", "")}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-muted">
                Revisar em dia distribui o esforço: o que fica para amanhã se soma ao de amanhã. Cards novos não entram nesta conta.
              </p>
            </section>
          </div>
        </div>
      )}

      {tab === "biblioteca" && (
        <div>
          {d.total === 0 ? (
            <p className="paper-card text-muted">Crie cards no caderno de cada assunto, em Meu Edital, ou use “Transformar meu caderno em cards”.</p>
          ) : (
            <Library parts={d.byPart} />
          )}
        </div>
      )}

      {tab === "painel" && <Panel d={d} />}

      {tab === "dificeis" && (
        <section className="paper-card flex flex-col gap-3">
          <h2 className="text-lg font-bold">
            {d.hard.length} {d.hard.length === 1 ? "card difícil" : "cards difíceis"}
          </h2>
          <p className="text-sm text-muted">
            Cards em que você marcou “Errei” duas vezes ou mais nos últimos 4 meses. Vale reescrever no caderno com as suas palavras.
          </p>
          {d.hard.length > 0 ? (
            <Link href="/treinar?escopo=dificeis" className="btn-primary self-start">
              <Play aria-hidden className="size-4" /> Treinar os difíceis
            </Link>
          ) : (
            <p className="text-sm">Nenhum por enquanto. 💪</p>
          )}
        </section>
      )}
    </>
  );
}

function Panel({ d }: { d: Awaited<ReturnType<typeof getFlashDeck>> }) {
  // Calendário do mês atual (semana começa no domingo).
  const first = `${d.today.slice(0, 7)}-01`;
  const startDow = new Date(`${first}T12:00:00Z`).getUTCDay();
  const start = addDays(first, -startDow);
  const days = [...Array(42)].map((_, i) => addDays(start, i));
  const month = d.today.slice(0, 7);
  const withCards = d.byPart.filter((p) => p.total > 0);
  const mastered = withCards.reduce((s, p) => s + p.mastered, 0);
  return (
    <div className="flex flex-col gap-4">
      <section className="paper-card flex flex-col gap-3" aria-labelledby="cal-t">
        <div className="flex items-center justify-between">
          <h2 id="cal-t" className="flex items-center gap-2 text-lg font-bold capitalize">
            <CalendarDays aria-hidden className="size-5 text-ink" /> {fmt(d.today, { month: "long", year: "numeric" })}
          </h2>
          <span className="flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-[var(--ink)]" /> previstas
            </span>
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-[var(--good)]" /> feitas
            </span>
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-bold text-muted uppercase" aria-hidden>
          {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const done = d.doneByDay.get(day) ?? 0;
            const due = day >= d.today ? (d.dueByDay.get(day) ?? 0) : 0;
            const inMonth = day.startsWith(month);
            return (
              <li
                key={day}
                className={`flex min-h-14 flex-col rounded-lg p-1.5 text-left ${day === d.today ? "ring-2 ring-[var(--marker)]" : ""} ${inMonth ? "bg-soft" : "opacity-40"}`}
                title={`${fmt(day, { day: "numeric", month: "long" })}: ${done} feitas${due ? `, ${due} previstas` : ""}`}
              >
                <span className="text-xs font-bold">{Number(day.slice(8))}</span>
                {done > 0 && <span className="text-[0.65rem] font-bold text-good">✓ {done}</span>}
                {due > 0 && <span className="text-[0.65rem] font-bold text-ink">{due} prev.</span>}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="paper-card flex flex-col gap-3" aria-labelledby="dom-t">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="dom-t" className="text-lg font-bold">
            Domínio por matéria
          </h2>
          <span className="text-sm text-muted">
            {mastered} de {d.total} cards dominados
          </span>
        </div>
        <p className="text-xs text-muted">Dominado = você lembra bem há 3 semanas ou mais (o card só volta daqui a bastante tempo).</p>
        <ul className="grid gap-2 md:grid-cols-2">
          {withCards.map((p) => {
            const pct = Math.round((p.mastered / p.total) * 100);
            return (
              <li key={p.id} className={`part-${p.color} rounded-xl bg-soft p-3`}>
                <div className="flex justify-between gap-2">
                  <b className="text-sm">{p.name}</b>
                  <b>{pct}%</b>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
                  <div className="part-bar h-full rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {p.total} cards · {p.fresh} novos
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
