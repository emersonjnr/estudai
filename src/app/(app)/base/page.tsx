import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GraduationCap } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Ring } from "@/components/ring";
import { getBaseOverview, type CourseView } from "@/lib/data/base-view";
import { COURSE_ART, COURSE_ICON } from "./icons";

export const metadata: Metadata = { title: "Cursos base" };

export default function BasePage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando os cursos…</p>}>
      <Base />
    </Suspense>
  );
}

async function Base() {
  const { examTitle, courses } = await getBaseOverview();
  const trail = courses.filter((c) => c.inTrail);
  const others = courses.filter((c) => !c.inTrail);
  return (
    <>
      <PageHero
        eyebrow="Cursos base"
        icon={GraduationCap}
        title="Comece pela base"
        subtitle="Lições curtas do que os assuntos difíceis pressupõem: lógica antes de Java, porcentagem antes de probabilidade. Já sabe? Faça o teste rápido ou marque como concluído."
      />

      {trail.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="trilha-t">
          <h2 id="trilha-t" className="text-lg font-bold">
            Na sua trilha · {examTitle}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {trail.map((c) => (
              <CourseCard key={c.course.slug} c={c} />
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="outros-t">
          <h2 id="outros-t" className="text-lg font-bold">
            {trail.length ? "Outros cursos base" : "Cursos base"}
          </h2>
          <p className="text-sm text-muted">Seu edital não pede estes, mas você pode estudar qualquer um e colocá-lo na sua trilha.</p>
          <div className="grid gap-3 md:grid-cols-2">
            {others.map((c) => (
              <CourseCard key={c.course.slug} c={c} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function CourseCard({ c }: { c: CourseView }) {
  const Icon = COURSE_ICON[c.course.slug];
  const total = c.lessons.length;
  const pct = Math.round((c.done / total) * 100);
  return (
    <Link href={`/base/${c.course.slug}`} className="paper-card flex flex-col gap-3 transition hover:-translate-y-0.5">
      <div className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br p-4 text-white ${COURSE_ART[c.course.slug]}`}>
        {Icon && <Icon aria-hidden className="size-8" />}
        <span className="text-lg font-extrabold">{c.course.title}</span>
      </div>
      <p className="text-sm">{c.course.pitch}</p>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          {total} lições
          {c.dependents.length > 0 && ` · ajuda em ${c.dependents.length} ${c.dependents.length === 1 ? "assunto" : "assuntos"} do seu edital`}
        </span>
        {c.inTrail && (
          <Ring pct={pct} size={40} stroke={5}>
            <span className="text-[0.65rem] font-bold">{pct}%</span>
          </Ring>
        )}
      </div>
    </Link>
  );
}
