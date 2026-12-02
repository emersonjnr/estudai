import "server-only";
import { getEdital } from "./queries";
import { BASE_COURSES, coursesFor, courseOfSlug, lessonSlug, type BaseCourse } from "@/domain/base-courses";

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
