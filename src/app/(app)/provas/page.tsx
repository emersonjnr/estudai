import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileClock, Filter, Layers, ListOrdered } from "lucide-react";
import { careerAreas, pastOverview } from "@/lib/data/past-exams";
import { AREAS, type Area } from "@/domain/areas";
import { PAST_TOPICS, subtopicKey } from "@/domain/past-topics";
import { PageHero } from "@/components/page-hero";
import { Ring } from "@/components/ring";
import { AreaStart, ExamList } from "./provas-ui";

export const metadata: Metadata = { title: "Provas anteriores" };

export default function ProvasPage({ searchParams }: PageProps<"/provas">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo as provas anteriores…</p>}>
      <Provas searchParams={searchParams} />
    </Suspense>
  );
}

async function Provas({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const tab = sp.aba === "provas" ? "provas" : "materias";
  const todas = sp.todas === "1";
  const [{ byArea, byTopic, exams, totals }, order] = await Promise.all([pastOverview(), careerAreas()]);
  // Matérias da carreira do aluno; as de outros cargos (saúde, direito…) só quando ele pede.
  const outras = (Object.keys(AREAS) as Area[]).filter((a) => !order.includes(a) && (byArea.get(a) ?? 0) > 0);
  const areas = [...order, ...(todas ? outras : [])].filter((a) => (byArea.get(a) ?? 0) > 0);
  const total = [...byArea.values()].reduce((s, n) => s + n, 0);
  const pct = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;

  return (
    <>
      <PageHero
        overlap
        eyebrow="Provas anteriores · questões reais"
        icon={FileClock}
        title="Treine com provas que já caíram"
        subtitle="Questões de concursos de verdade, com o gabarito oficial. Português, Matemática e Inglês caem em quase todo concurso: treine por matéria ou faça a prova inteira."
      >
        <nav aria-label="Visões" className="mt-3 flex flex-wrap gap-1 rounded-2xl bg-white/10 p-1">
          {[
            ["materias", "Por matéria", Layers],
            ["provas", "Provas completas", ListOrdered],
          ].map(([id, label, Icon]) => {
            const I = Icon as typeof Layers;
            return (
              <Link
                key={id as string}
                href={id === "materias" ? "/provas" : "/provas?aba=provas"}
                aria-current={tab === id ? "page" : undefined}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${tab === id ? "bg-white text-[#0b1626]" : "text-white"}`}
              >
                <I aria-hidden className="size-4" /> {label as string}
              </Link>
            );
          })}
          <Link href="/questoes/filtrar?origem=provas" className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white">
            <Filter aria-hidden className="size-4" /> Filtrar e cadernos
          </Link>
        </nav>
      </PageHero>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {total === 0 ? (
            <p className="paper-card">As provas anteriores estão sendo organizadas e conferidas. Em breve aparecem aqui.</p>
          ) : tab === "materias" ? (
            <section className="paper-card flex flex-col gap-3">
              <h2 className="text-lg font-bold">Escolha a matéria</h2>
              <p className="text-sm text-muted">Blocos de 10 questões de provas diferentes. As que você ainda não fez aparecem primeiro.</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {areas.map((a, i) => (
                  <li key={a} className="flex flex-col gap-1">
                    <AreaStart area={a} label={AREAS[a]} count={byArea.get(a) ?? 0} highlight={i < 3} />
                    <TopicLinks area={a} topics={byTopic.get(a)} />
                  </li>
                ))}
              </ul>
              {outras.length > 0 && (
                <Link href={todas ? "/provas" : "/provas?todas=1"} className="self-start text-sm text-muted underline">
                  {todas
                    ? "Mostrar só as matérias do meu concurso"
                    : `Ver também matérias de outros cargos (${outras.map((a) => AREAS[a]).join(", ")})`}
                </Link>
              )}
            </section>
          ) : (
            <ExamList exams={exams} />
          )}
        </div>
        <aside className="paper-card flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <Ring pct={pct} size={72} stroke={8}>
              <span className="text-base font-extrabold">{totals.answered ? `${pct}%` : "–"}</span>
            </Ring>
            <div>
              <p className="eyebrow text-ink">Seu acerto</p>
              <p className="font-bold">
                {totals.correct} de {totals.answered}
              </p>
            </div>
          </div>
          <p className="text-sm text-muted">
            {total.toLocaleString("pt-BR")} questões prontas em {exams.length} provas. Gabarito oficial da banca; quando a prova não tinha gabarito, a
            resposta foi conferida antes de aparecer aqui.
          </p>
        </aside>
      </div>
    </>
  );
}

/** Assuntos da matéria (com o nº de questões); cada um abre o filtro já marcado. */
function TopicLinks({ area, topics }: { area: Area; topics?: Map<string, number> }) {
  if (!topics?.size) return null;
  const order = PAST_TOPICS[area] ?? [];
  const pos = (t: string) => (order.indexOf(t) < 0 ? 999 : order.indexOf(t));
  const list = [...topics].sort(([a], [b]) => pos(a) - pos(b) || a.localeCompare(b, "pt-BR"));
  return (
    <details className="rounded-xl bg-soft px-3 py-2 text-sm">
      <summary className="cursor-pointer font-bold">Por assunto ({list.length})</summary>
      <ul className="mt-2 flex flex-col gap-1">
        {list.map(([t, n]) => (
          <li key={t}>
            <Link
              href={`/questoes/filtrar?origem=provas&materia=${area}&assunto=${encodeURIComponent(subtopicKey(area, t))}`}
              className="flex justify-between gap-2 underline-offset-2 hover:underline"
            >
              <span>{t}</span>
              <span className="text-muted">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
