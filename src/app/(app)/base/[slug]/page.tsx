import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { getBaseOverview } from "@/lib/data/base-view";
import { CourseActions } from "./course-actions";
import { COURSE_ART, COURSE_ICON } from "../icons";

export const metadata: Metadata = { title: "Curso base" };

export default function CoursePage({ params }: PageProps<"/base/[slug]">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo o curso…</p>}>
      <Course params={params} />
    </Suspense>
  );
}

async function Course({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { courses } = await getBaseOverview();
  const c = courses.find((x) => x.course.slug === slug);
  if (!c) {
    return (
      <section className="paper-card flex flex-col gap-3">
        <p>Curso não encontrado.</p>
        <Link href="/base" className="btn-primary self-start">
          Ver os cursos base
        </Link>
      </section>
    );
  }
  const Icon = COURSE_ICON[slug];
  const next = c.lessons.find((l) => l.userTopicId && !l.studied);
  const allDone = c.inTrail && c.lessons.every((l) => l.studied);
  const mastered = c.inTrail && c.lessons.every((l) => l.mastered);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/base" className="btn self-start px-3 py-1.5 text-sm">
        <ArrowLeft aria-hidden className="size-4" /> Cursos base
      </Link>

      <header className={`flex flex-col gap-2 rounded-3xl bg-gradient-to-br p-6 text-white ${COURSE_ART[slug]}`}>
        <span className="flex items-center gap-3">
          {Icon && <Icon aria-hidden className="size-9" />}
          <h1 className="text-2xl font-extrabold">{c.course.title}</h1>
        </span>
        <p className="opacity-90">{c.course.pitch}</p>
        <p className="text-sm opacity-80">
          {c.lessons.length} lições curtas · cada uma com aula guiada, cards e questões
          {c.inTrail && ` · ${c.done} de ${c.lessons.length} feitas`}
        </p>
      </header>

      <CourseActions
        slug={slug}
        inTrail={c.inTrail}
        allDone={allDone}
        mastered={mastered}
        nextHref={next ? `/edital/${next.userTopicId}?primeiro=1` : null}
      />

      <section className="paper-card flex flex-col gap-2" aria-labelledby="licoes-t">
        <h2 id="licoes-t" className="text-lg font-bold">
          Lições
        </h2>
        <ol className="flex flex-col gap-1.5">
          {c.lessons.map((l, i) => {
            const body = (
              <>
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${l.studied ? "bg-[var(--good)] text-white" : "bg-soft"}`}
                >
                  {l.studied ? <CircleCheck aria-hidden className="size-4" /> : i + 1}
                </span>
                <span className="flex-1">{l.title}</span>
                {l.studied && <span className="text-xs text-good">{l.mastered ? "já sabia" : "estudada"}</span>}
              </>
            );
            return (
              <li key={l.n}>
                {l.userTopicId ? (
                  <Link href={`/edital/${l.userTopicId}`} className="flex items-center gap-3 rounded-xl bg-soft/60 px-3 py-2 hover:bg-soft">
                    {body}
                  </Link>
                ) : (
                  <span className="flex items-center gap-3 rounded-xl bg-soft/60 px-3 py-2">{body}</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {c.dependents.length > 0 && (
        <section className="paper-card flex flex-col gap-2 text-sm" aria-labelledby="dep-t">
          <h2 id="dep-t" className="text-lg font-bold">
            Ajuda nestes assuntos do seu edital
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {c.dependents.slice(0, 24).map((d) => (
              <li key={d.id}>
                <Link href={`/edital/${d.id}`} className="chip border-[var(--rule)] bg-soft hover:underline">
                  {d.title}
                </Link>
              </li>
            ))}
            {c.dependents.length > 24 && <li className="chip border-[var(--rule)]">+{c.dependents.length - 24}</li>}
          </ul>
        </section>
      )}
    </div>
  );
}
