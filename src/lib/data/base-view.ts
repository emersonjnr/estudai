import "server-only";
import { getActiveExam, getEdital } from "./queries";
import { BASE_COURSES, coursesFor, courseBySlug, courseOfSlug, lessonSlug, type BaseCourse } from "@/domain/base-courses";

export interface CourseView {
  course: BaseCourse;
  inTrail: boolean;
  /** Lições na ordem de ensinar; `userTopicId` só quando o curso está na trilha. */
  lessons: { n: number; title: string; userTopicId: string | null; studied: boolean; mastered: boolean }[];
  done: number;
  /** Assuntos do edital que dependem deste curso. */
  dependents: { id: string; title: string }[];
}

/** Cursos base do ponto de vista do aluno: os da trilha (com progresso) e os outros, com os assuntos do edital que pedem cada um. */
export async function getBaseOverview(): Promise<{ examTitle: string; courses: CourseView[] }> {
  const { supabase, exam, parts, topics } = await getEdital();
  const baseParts = new Set(parts.filter((p) => p.is_base).map((p) => p.id));
  const ids = [...new Set(topics.map((t) => t.topic_id).filter(Boolean))] as string[];
  const { data: cat } = ids.length ? await supabase.from("topics").select("id, slug, past_area, past_subtopics").in("id", ids) : { data: [] };
  const catOf = new Map((cat ?? []).map((c) => [c.id as string, c]));

  const mine = new Map<string, (typeof topics)[number]>();
  const dependents = new Map<string, { id: string; title: string }[]>();
  for (const t of topics) {
    const c = t.topic_id ? catOf.get(t.topic_id) : undefined;
    if (!c) continue;
    if (baseParts.has(t.user_part_id)) mine.set(c.slug as string, t);
    else
      for (const course of coursesFor(c.past_area as string | null, c.past_subtopics as string[] | null))
        dependents.set(course, [...(dependents.get(course) ?? []), { id: t.id, title: t.title }]);
  }

  const courses = BASE_COURSES.map((course) => {
    const lessons = course.lessons.map((l) => {
      const t = mine.get(lessonSlug(course.slug, l.n));
      return { n: l.n, title: l.title, userTopicId: t?.id ?? null, studied: !!t?.first_session_on, mastered: t?.status === "dominado" };
    });
    const inTrail = lessons.some((l) => l.userTopicId);
    return { course, inTrail, lessons, done: lessons.filter((l) => l.studied).length, dependents: dependents.get(course.slug) ?? [] };
  });
  // Na trilha primeiro; depois os que o edital mais usa.
  courses.sort((a, b) => Number(b.inTrail) - Number(a.inTrail) || b.dependents.length - a.dependents.length);
  return { examTitle: exam.title, courses };
}

export const isBaseSlug = (slug: string | null | undefined) => !!slug && courseOfSlug(slug) != null;

/** Numa lição de curso base: o curso, a posição e as lições vizinhas (do aluno), para navegar pelo curso. */
export async function baseLessonNav(catalogTopicId: string | null) {
  if (!catalogTopicId) return null;
  const { supabase, exam } = await getActiveExam();
  const { data: t } = await supabase.from("topics").select("slug").eq("id", catalogTopicId).maybeSingle();
  const slug = courseOfSlug((t?.slug as string | undefined) ?? "");
  const course = slug ? courseBySlug(slug) : null;
  if (!course) return null;
  const { data } = await supabase
    .from("user_topics")
    .select("id, first_session_on, topics!inner(slug), user_parts!inner(user_exam_id, is_base)")
    .eq("user_parts.user_exam_id", exam.id)
    .eq("user_parts.is_base", true)
    .like("topics.slug", `base-${course.slug}-%`);
  const mine = new Map(
    ((data ?? []) as unknown as { id: string; first_session_on: string | null; topics: { slug: string } }[]).map((r) => [r.topics.slug, r]),
  );
  const ordered = course.lessons.map((l) => mine.get(lessonSlug(course.slug, l.n))).filter(Boolean) as {
    id: string;
    first_session_on: string | null;
    topics: { slug: string };
  }[];
  const i = ordered.findIndex((r) => r.topics.slug === t!.slug);
  if (i < 0) return null;
  return {
    course: { slug: course.slug, title: course.title },
    index: i + 1,
    total: ordered.length,
    done: ordered.filter((r) => r.first_session_on).length,
    prev: ordered[i - 1]?.id ?? null,
    next: ordered[i + 1]?.id ?? null,
  };
}
