import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { loadMock } from "@/lib/data/mock";
import { MockRunner } from "./mock-runner";

export default function MockPage({ params }: PageProps<"/simulado/[id]">) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Suspense fallback={<p className="text-muted">Abrindo o simulado…</p>}>
        <Mock params={params} />
      </Suspense>
    </div>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];

async function Mock({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { userId } = await requireUser();
  const data = await loadMock(userId, id);
  if (!data) notFound();
  const { mock, items } = data;

  if (mock.status === "em_andamento") {
    const endsAt = new Date(mock.started_at).getTime() + mock.duration_minutes * 60_000;
    return (
      <MockRunner
        mockId={mock.id}
        endsAt={endsAt}
        items={items.map((i) => ({
          position: i.position,
          part: i.part,
          stem: i.stem,
          options: i.options,
          chosen: i.chosen,
        }))}
      />
    );
  }

  const r = mock.result as {
    points: number;
    maxPoints: number;
    pct: number;
    passed: boolean | null;
    byPart: { name: string; points: number; maxPoints: number; pct: number }[];
  } | null;
  const wrongByTopic = new Map<string, number>();
  items.filter((i) => !i.correct).forEach((i) => wrongByTopic.set(i.topic ?? "", (wrongByTopic.get(i.topic ?? "") ?? 0) + 1));
  const weak = [...wrongByTopic].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <nav>
        <Link href="/simulado" className="font-semibold text-ink underline">
          ← Simulados
        </Link>
      </nav>
      {r && (
        <section className="paper-card flex flex-col gap-3 text-center">
          <h1 className="font-hand text-4xl text-ink">Sua nota</h1>
          <p className="text-5xl font-bold">
            {String(r.pct).replace(".", ",")}
            <small className="text-xl">%</small>
          </p>
          <p className="text-muted">
            {r.points} de {r.maxPoints} pontos, com os pesos do edital
          </p>
          {r.passed != null && (
            <p className={r.passed ? "note-ok" : "note-err"}>
              {r.passed
                ? "Acima da nota mínima do edital. 🎉 Continue nesse ritmo!"
                : "Abaixo da nota mínima. Use a lista de pontos fracos abaixo: é exatamente o que estudar agora. 💪"}
            </p>
          )}
          {mock.shortfall > 0 && (
            <p className="text-xs text-muted">
              Este simulado teve {items.length} questões ({mock.shortfall} a menos que a prova real), porque o banco revisado ainda está crescendo.
            </p>
          )}
          <div className="flex flex-col gap-2 text-left">
            {r.byPart.map((p) => (
              <div key={p.name}>
                <div className="flex justify-between text-sm">
                  <b>{p.name}</b>
                  <span>
                    {p.points}/{p.maxPoints} · {String(p.pct).replace(".", ",")}%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[var(--rule)]">
                  <div className="h-full rounded-full bg-[var(--good)]" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {weak.length > 0 && (
        <section className="paper-card flex flex-col gap-2">
          <h2 className="text-lg font-bold">Onde focar agora</h2>
          <ul className="list-inside list-disc">
            {weak.map(([t, n]) => (
              <li key={t}>
                {t}{" "}
                <span className="text-muted">
                  ({n} erro{n > 1 ? "s" : ""})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-label="Gabarito comentado">
        <h2 className="text-lg font-bold">Gabarito comentado</h2>
        {items.map((i) => (
          <article key={i.position} className="paper-card flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase text-muted">
              {i.position}. {i.part} · {i.topic} · {i.correct ? "✅ acertou" : i.chosen == null ? "⬜ em branco" : "❌ errou"}
            </span>
            <p className="whitespace-pre-wrap">{i.stem}</p>
            <ol className="flex flex-col gap-1">
              {i.options.map((o, k) => (
                <li
                  key={k}
                  className={`rounded-lg p-2 ${k === i.correctIndex ? "bg-[color-mix(in_srgb,var(--good)_18%,transparent)] font-semibold" : k === i.chosen ? "bg-[color-mix(in_srgb,var(--bad)_15%,transparent)]" : ""}`}
                >
                  {LETTERS[k]}) {o}
                </li>
              ))}
            </ol>
            {i.explanation && <p className="text-sm text-muted">💡 {i.explanation}</p>}
          </article>
        ))}
      </section>
    </>
  );
}
