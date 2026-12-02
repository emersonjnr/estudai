import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BASE_COURSES, coursesNeeded, courseOfSlug, lessonSlug } from "@/domain/base-courses";
import { log } from "@/lib/log";

/** Muda quando entram lições novas nos cursos: quem montou antes recebe as que faltam. */
export const BASE_COURSES_VERSION = "2026-12-03";

const ALL_SLUGS = BASE_COURSES.flatMap((c) => c.lessons.map((l) => lessonSlug(c.slug, l.n)));

/** Lições prontas no catálogo (com aula guiada): slug → id. Lição ainda sem aula não entra. */
async function readyLessons(admin: SupabaseClient) {
  const { data: tps } = await admin.from("topics").select("id, slug").in("slug", ALL_SLUGS);
  const ids = (tps ?? []).map((t) => t.id as string);
  const { data: les } = ids.length ? await admin.from("topic_lessons").select("topic_id").in("topic_id", ids) : { data: [] };
  const ok = new Set((les ?? []).map((l) => l.topic_id as string));
  return new Map((tps ?? []).filter((t) => ok.has(t.id as string)).map((t) => [t.slug as string, t.id as string]));
}

/**
 * Monta (uma vez) a parte "Cursos base" no edital do aluno, só com os cursos que este edital pede; depois, quando os
 * cursos ganham lições novas (BASE_COURSES_VERSION), acrescenta as que faltam. Se o aluno apagou a parte, não volta.
 * `courses` força cursos específicos (o aluno pediu "Adicionar à minha trilha").
 */
export async function syncBaseCourses(
  supabase: SupabaseClient,
  admin: SupabaseClient,
  userId: string,
  exam: { id: string; base_synced_at?: string | null },
  courses?: string[],
): Promise<boolean> {
  const upToDate = exam.base_synced_at && exam.base_synced_at >= BASE_COURSES_VERSION;
  if (upToDate && !courses) return false;
  // Uma montagem por vez: a primeira requisição reserva (marca a versão); as que chegam junto (várias partes da página
  // carregam o edital ao mesmo tempo) não acham nada para reservar e saem. Sem isso, a parte era criada duas vezes.
  if (!courses) {
    let claim = supabase.from("user_exams").update({ base_synced_at: BASE_COURSES_VERSION }).eq("id", exam.id);
    claim = exam.base_synced_at ? claim.lt("base_synced_at", BASE_COURSES_VERSION) : claim.is("base_synced_at", null);
    const { data: got } = await claim.select("id");
    if (!got?.length) return false;
  }
  const release = () =>
    supabase
      .from("user_exams")
      .update({ base_synced_at: exam.base_synced_at ?? null })
      .eq("id", exam.id);

  const { data: parts } = await supabase.from("user_parts").select("id, sort, is_base").eq("user_exam_id", exam.id);
  let basePart = (parts ?? []).find((p) => p.is_base);
  // Já montou antes e o aluno apagou a parte: respeita (a não ser que ele peça um curso).
  if (exam.base_synced_at && !basePart && !courses) return markSynced(supabase, exam.id);

  const { data: uts } = await supabase
    .from("user_topics")
    .select("id, topic_id, user_part_id, topics(slug, past_area, past_subtopics)")
    .in(
      "user_part_id",
      (parts ?? []).map((p) => p.id),
    );
  type Row = {
    id: string;
    topic_id: string | null;
    user_part_id: string;
    topics: { slug: string; past_area: string | null; past_subtopics: string[] | null } | null;
  };
  const rows = (uts ?? []) as unknown as Row[];
  const editalTopics = rows.filter((r) => r.user_part_id !== basePart?.id && r.topics);
  let wanted = coursesNeeded(editalTopics.map((r) => ({ area: r.topics!.past_area, subtopics: r.topics!.past_subtopics })));
  // Antes do primeiro montar, só entra o que o edital pede; nas atualizações, só cursos que o aluno já tem.
  const have = new Set(rows.filter((r) => r.user_part_id === basePart?.id && r.topics).map((r) => courseOfSlug(r.topics!.slug)));
  if (exam.base_synced_at) wanted = wanted.filter((c) => have.has(c));
  if (courses) wanted = [...new Set([...wanted, ...courses])];
  if (!wanted.length) return markSynced(supabase, exam.id);

  const ready = await readyLessons(admin);
  const already = new Set(rows.map((r) => r.topic_id));
  const toAdd = BASE_COURSES.filter((c) => wanted.includes(c.slug)).flatMap((c) =>
    c.lessons
      .map((l, i) => ({ course: c, title: l.title, order: i, id: ready.get(lessonSlug(c.slug, l.n)) }))
      .filter((x) => x.id && !already.has(x.id)),
  );
  if (!toAdd.length) return markSynced(supabase, exam.id);

  if (!basePart) {
    const minSort = Math.min(0, ...(parts ?? []).map((p) => Number(p.sort ?? 0)));
    const { data: created, error } = await supabase
      .from("user_parts")
      .insert({ user_exam_id: exam.id, name: "Cursos base", color: "teal", is_base: true, sort: minSort - 1 })
      .select("id, sort, is_base")
      .single();
    if (error || !created) {
      log.error("base.part", { user: userId, code: error?.code ?? null });
      if (!courses) await release();
      return false;
    }
    basePart = created;
  }
  // Ordem: cursos na ordem do catálogo, lições na ordem de ensinar.
  const courseRank = new Map(BASE_COURSES.map((c, i) => [c.slug, i]));
  const ins = await supabase.from("user_topics").insert(
    toAdd.map((x) => ({
      user_part_id: basePart!.id,
      topic_id: x.id,
      title: x.title,
      priority: "baixa",
      sort: courseRank.get(x.course.slug)! * 100 + x.order,
    })),
  );
  if (ins.error) {
    log.error("base.topics", { user: userId, code: ins.error.code });
    if (!courses) await release();
    return false;
  }
  log.info("base.sync", { user: userId, courses: wanted.length, lessons: toAdd.length });
  await markSynced(supabase, exam.id);
  return true;
}

async function markSynced(supabase: SupabaseClient, examId: string) {
  await supabase.from("user_exams").update({ base_synced_at: BASE_COURSES_VERSION }).eq("id", examId);
  return false;
}
