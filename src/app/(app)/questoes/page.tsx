import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Activity, CircleHelp, Filter, Star, Target } from "lucide-react";
import { getQuestionBank } from "@/lib/data/questions";
import { BLOCK_SIZE } from "@/domain/question-block";
import { PageHero } from "@/components/page-hero";
import { Ring } from "@/components/ring";
import { FilterStart, StartButton } from "./start-ui";

export const metadata: Metadata = { title: "Questões" };

export default function QuestoesPage({ searchParams }: PageProps<"/questoes">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo o banco de questões…</p>}>
      <Questoes searchParams={searchParams} />
    </Suspense>
  );
}

const TABS = [
  { id: "resolver", label: "Resolver questões", icon: Target },
  { id: "favoritas", label: "Favoritas", icon: Star },
  { id: "desempenho", label: "Meu desempenho", icon: Activity },
] as const;

async function Questoes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const tab = TABS.find((t) => t.id === sp.aba)?.id ?? "resolver";
  const { exam, parts, topicInfo, pool, history, perTopic, totals } = await getQuestionBank();
  const pct = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;
  const unseen = pool.filter((q) => !history.last.has(q.id)).length;
  const wrong = pool.filter((q) => history.last.get(q.id) === false).length;
  const partName = new Map(parts.map((p) => [p.id, p.name]));
  const countPart = (id: string) => pool.filter((q) => q.partId === id).length;
  const countTopic = (id: string) => pool.filter((q) => q.topicId === id).length;

  return (
    <>
      <PageHero
        overlap
        eyebrow={`Questões · ${exam.title}`}
        icon={CircleHelp}
        title="Banco de questões"
        subtitle={`Blocos de ${BLOCK_SIZE} questões inéditas no estilo da banca, revisadas uma a uma. Você responde, vê a correção na hora e o que errou volta mais vezes.`}
      >
        <nav aria-label="Seções de questões" className="mt-3 flex flex-wrap gap-1 rounded-2xl bg-white/10 p-1">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={t.id === "resolver" ? "/questoes" : `/questoes?aba=${t.id}`}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${tab === t.id ? "bg-white text-[#0b1626]" : "text-white"}`}
            >
              <t.icon aria-hidden className="size-4" /> {t.label}
            </Link>
          ))}
          <Link href="/questoes/filtrar?origem=ineditas" className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white">
            <Filter aria-hidden className="size-4" /> Filtrar e cadernos
          </Link>
        </nav>
      </PageHero>

      {tab === "resolver" && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="paper-card flex flex-col gap-5">
            {pool.length === 0 ? (
              <p className="rounded-xl border-2 border-dashed border-[var(--rule)] p-4">
                Ainda não há questões revisadas para o seu edital. Elas chegam aos poucos, conferidas uma a uma antes de aparecer aqui. Enquanto isso,
                siga a Jornada e treine com os seus flashcards.
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-3 rounded-2xl bg-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="eyebrow text-ink">Mistura do dia</p>
                    <p className="text-lg font-bold">Inéditas primeiro, depois as que você errou</p>
                    <p className="text-sm text-muted">Mais peso para prioridade alta e para os seus pontos fracos.</p>
                  </div>
                  <StartButton mode="mix" label={`Começar bloco de ${BLOCK_SIZE}`} />
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
                  <FilterStart
                    mode="parte"
                    label="Por parte do edital"
                    options={parts.map((p) => ({ id: p.id, name: p.name, count: countPart(p.id) }))}
                  />
                  <FilterStart
                    mode="assunto"
                    label="Por assunto"
                    options={[...topicInfo].map(([id, t]) => ({ id, name: t.title, count: countTopic(id), group: partName.get(t.partId) }))}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <StartButton mode="erradas" label={`Refazer as que errei (${wrong})`} className="btn" />
                  <StartButton mode="favoritas" label={`Favoritas (${history.favorites.size})`} className="btn" />
                </div>
              </>
            )}
          </section>
          <aside className="paper-card flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Ring pct={pct} size={76} stroke={8}>
                <span className="text-lg font-extrabold">{totals.answered ? `${pct}%` : "–"}</span>
              </Ring>
              <div>
                <p className="eyebrow text-ink">Seu acerto</p>
                <p className="text-lg font-bold">
                  {totals.correct} de {totals.answered}
                </p>
                <p className="text-xs text-muted">respostas neste edital</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-soft p-2">
                <dt className="text-xs text-muted">No banco</dt>
                <dd className="text-xl font-extrabold">{pool.length}</dd>
              </div>
              <div className="rounded-xl bg-soft p-2">
                <dt className="text-xs text-muted">Inéditas p/ você</dt>
                <dd className="text-xl font-extrabold">{unseen}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {tab === "favoritas" && (
        <section className="paper-card flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              {history.favorites.size} {history.favorites.size === 1 ? "questão favorita" : "questões favoritas"}
            </h2>
            {history.favorites.size > 0 && <StartButton mode="favoritas" label="Resolver as favoritas" />}
          </div>
          <ul className="flex flex-col gap-1 text-sm">
            {pool
              .filter((q) => history.favorites.has(q.id))
              .map((q) => (
                <li key={q.id} className="flex justify-between gap-2 rounded-lg bg-soft px-3 py-2">
                  <span>
                    <span className="font-mono text-xs text-muted">#{q.id.slice(0, 6).toUpperCase()}</span> {topicInfo.get(q.topicId)?.title}
                  </span>
                  <span className={history.last.get(q.id) === false ? "text-bad" : history.last.get(q.id) ? "text-good" : "text-muted"}>
                    {history.last.has(q.id) ? (history.last.get(q.id) ? "acertou" : "errou") : "não respondida"}
                  </span>
                </li>
              ))}
          </ul>
          {history.favorites.size === 0 && (
            <p className="text-sm text-muted">Toque na ⭐ (ou aperte F) durante um bloco para guardar uma questão aqui.</p>
          )}
        </section>
      )}

      {tab === "desempenho" && (
        <section className="paper-card flex flex-col gap-4">
          <h2 className="text-lg font-bold">Acerto por parte e por assunto</h2>
          {totals.answered === 0 && <p className="text-sm text-muted">Resolva um bloco para ver o seu desempenho aqui.</p>}
          {parts.map((p) => {
            const rows = [...topicInfo]
              .filter(([id, t]) => t.partId === p.id && perTopic.has(id))
              .map(([id, t]) => ({ id, title: t.title, ...perTopic.get(id)! }));
            if (!rows.length) return null;
            const q = rows.reduce((s, r) => s + r.q, 0);
            const ok = rows.reduce((s, r) => s + r.ok, 0);
            return (
              <div key={p.id} className={`part-${p.color} flex flex-col gap-2`}>
                <div className="flex justify-between gap-2">
                  <b>{p.name}</b>
                  <span className="text-sm text-muted">
                    {ok}/{q} · {Math.round((ok / q) * 100)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
                  <div className="part-bar h-full rounded-full" style={{ width: `${(ok / q) * 100}%` }} />
                </div>
                <ul className="flex flex-col gap-1 text-sm">
                  {rows
                    .sort((a, b) => a.ok / a.q - b.ok / b.q)
                    .map((r) => (
                      <li key={r.id} className="flex justify-between gap-2 rounded-lg bg-soft px-3 py-1.5">
                        <span>{r.title}</span>
                        <b className={r.ok / r.q < 0.6 ? "text-bad" : "text-good"}>
                          {Math.round((r.ok / r.q) * 100)}% <span className="font-normal text-muted">({r.q})</span>
                        </b>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
