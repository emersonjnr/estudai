import "server-only";
import { createAdminClient, requireUser } from "@/lib/supabase/server";
import { AREAS, AREAS_BY_CAREER, lawMayBeOutdated, type Area } from "@/domain/areas";
import { PAST_TOPICS, uniqueByContent } from "@/domain/past-topics";
import type { BlockQuestion } from "./questions";
import { allRows } from "./paged";
import { getActiveExam } from "./queries";

/**
 * Provas anteriores (questões reais). As tabelas source_* ficam fechadas para o aluno; aqui o servidor lê com a
 * chave secreta e entrega SÓ questões aprovadas (gabarito oficial ou resposta da IA revisada), SEM o gabarito.
 */

export interface PastExam {
  id: string;
  title: string;
  cargo: string | null;
  year: number;
  board: string | null;
  org: string | null;
  questions: number;
}

/** Contagem por área e lista de provas com questões prontas. */
export async function pastOverview() {
  const { supabase, userId } = await requireUser();
  const db = createAdminClient();
  const [qs, { data: exams }, mine] = await Promise.all([
    approvedSourceQuestions(),
    db.from("source_exams").select("id, title, cargo, year, org_label, exam_boards(name)").eq("kind", "prova").limit(1000),
    allRows<{ source_question_id: string; correct: boolean }>((a, b) =>
      supabase.from("source_attempts").select("source_question_id, correct").order("answered_at").range(a, b),
    ),
  ]);
  const all = qs ?? [];
  const unique = uniqueByContent(all);
  const byArea = new Map<Area, number>();
  // A prova completa mostra todas as questões dela (inclusive as que se repetem em outras provas).
  const byExam = new Map<string, number>();
  for (const q of all) byExam.set(q.source_exam_id, (byExam.get(q.source_exam_id) ?? 0) + 1);
  /** Matéria → assunto → nº de questões. */
  const byTopic = new Map<Area, Map<string, number>>();
  for (const q of unique) {
    const a = ((q.area as Area) in AREAS ? q.area : "especificos") as Area;
    byArea.set(a, (byArea.get(a) ?? 0) + 1);
    if (q.subtopic) {
      const m = byTopic.get(a) ?? new Map<string, number>();
      m.set(q.subtopic, (m.get(q.subtopic) ?? 0) + 1);
      byTopic.set(a, m);
    }
  }
  const list: PastExam[] = (exams ?? [])
    .filter((e) => (byExam.get(e.id as string) ?? 0) >= 5)
    .map((e) => ({
      id: e.id as string,
      title: e.title as string,
      cargo: (e.cargo as string | null) ?? null,
      year: e.year as number,
      board: (e.exam_boards as unknown as { name: string } | null)?.name ?? null,
      org: (e.org_label as string | null) ?? null,
      questions: byExam.get(e.id as string) ?? 0,
    }))
    .sort((a, b) => b.year - a.year);
  const answered = mine ?? [];
  return {
    userId,
    byArea,
    byTopic,
    exams: list,
    totals: { answered: answered.length, correct: answered.filter((a) => a.correct).length },
    seen: new Set(answered.map((a) => a.source_question_id as string)),
    /** Última resposta do aluno em cada questão (true = acertou). */
    last: new Map(answered.map((a) => [a.source_question_id, a.correct])),
    /** Uma por conteúdo (sem as repetidas entre provas). */
    questions: unique,
  };
}

/** Questões de provas anteriores prontas para o aluno (aprovadas, não anuladas, com resposta). Sem gabarito. */
export async function approvedSourceQuestions() {
  const db = createAdminClient();
  return allRows<PastRow>((a, b) =>
    db
      .from("source_questions")
      .select("id, area, subtopic, source_exam_id, content_key, source_exams(year)")
      .eq("review_status", "aprovada")
      .eq("annulled", false)
      .is("hidden_reason", null) // incompleta (grifo, figura ou texto que não veio no PDF): escondida do aluno
      .not("correct_index", "is", null)
      .order("id")
      .range(a, b)
      .overrideTypes<PastRow[], { merge: false }>(),
  );
}

type PastRow = {
  id: string;
  area: string | null;
  subtopic: string | null;
  source_exam_id: string;
  content_key: string;
  source_exams: { year: number } | null;
};

/** Matérias da carreira do concurso ativo do aluno (ordem de exibição). As outras ficam escondidas por padrão. */
export async function careerAreas(): Promise<Area[]> {
  const { supabase, exam } = await getActiveExam();
  const { data: cat } = exam.exam_id
    ? await supabase.from("exams").select("positions(careers(slug))").eq("id", exam.exam_id).maybeSingle()
    : { data: null };
  const career = (cat?.positions as unknown as { careers: { slug: string } } | null)?.careers.slug ?? "educacao";
  const profile = career === "bancaria" && /tecnologia/i.test(exam.title) ? "bancaria_ti" : career;
  return AREAS_BY_CAREER[profile] ?? AREAS_BY_CAREER.educacao;
}

/** Sorteia até `n` questões aprovadas da área, preferindo as que o aluno ainda não fez. */
export async function pickAreaBlock(area: Area, n = 10): Promise<string[]> {
  const { seen } = await pastOverview();
  const rows = uniqueByContent(await approvedSourceQuestions()).filter((q) => q.area === area);
  const ids = rows.map((q) => q.id);
  const fresh = ids.filter((id) => !seen.has(id));
  const pool = fresh.length >= n ? fresh : ids;
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  // O bloco vem agrupado por assunto (na ordem da lista da matéria), não misturado.
  const sub = new Map(rows.map((q) => [q.id, q.subtopic]));
  const order = PAST_TOPICS[area] ?? [];
  const pos = (id: string) => {
    const t = sub.get(id);
    const i = t ? order.indexOf(t) : -1;
    return i >= 0 ? i : t ? 500 + t.charCodeAt(0) : 999;
  };
  return pool.slice(0, n).sort((x, y) => pos(x) - pos(y));
}

/** Questões reais (sem repetidas) ligadas a um assunto do catálogo, pelos assuntos de prova que ele cobre. */
export async function pastForTopic(topicId: string) {
  const db = createAdminClient();
  const { data: t } = await db.from("topics").select("past_area, past_subtopics").eq("id", topicId).maybeSingle();
  const area = (t?.past_area as Area | null) ?? null;
  const subs = (t?.past_subtopics as string[] | null) ?? [];
  if (!area || !subs.length) return null;
  const ids = uniqueByContent(await approvedSourceQuestions())
    .filter((q) => q.area === area && q.subtopic && subs.includes(q.subtopic))
    .map((q) => q.id);
  return { area, subtopics: subs, ids };
}

/** Sorteia até `n` questões reais do assunto, as que o aluno ainda não fez primeiro, agrupadas por assunto de prova. */
export async function pickTopicBlock(topicId: string, n = 10): Promise<string[]> {
  const [past, { seen }] = await Promise.all([pastForTopic(topicId), pastOverview()]);
  if (!past?.ids.length) return [];
  const fresh = past.ids.filter((id) => !seen.has(id));
  const pool = fresh.length >= n ? fresh : past.ids;
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

export interface PastQuestion extends BlockQuestion {
  supportText: string | null;
  sourceLabel: string;
  answerLabel: string;
}

const LABEL = (e: { org_label: string | null; year: number; cargo: string | null; exam_boards: unknown }) =>
  [(e.exam_boards as { name: string } | null)?.name, e.year, e.org_label, e.cargo].filter(Boolean).join(" · ");

/** Questões (sem gabarito) por ids ou por prova inteira, na ordem. */
export async function loadPastBlock(p: { ids?: string[]; examId?: string }): Promise<PastQuestion[]> {
  await requireUser();
  const db = createAdminClient();
  let q = db
    .from("source_questions")
    .select(
      "id, number, stem, options, part_name, area, subtopic, answer_source, support_text, source_exams!inner(org_label, year, cargo, exam_boards(name))",
    )
    .eq("review_status", "aprovada")
    .eq("annulled", false)
    .is("hidden_reason", null) // incompleta (grifo, figura ou texto que não veio no PDF): escondida do aluno
    .not("correct_index", "is", null);
  if (p.examId) q = q.eq("source_exam_id", p.examId).order("number").limit(150);
  else q = q.in("id", (p.ids ?? []).slice(0, 30));
  const { data } = await q;
  const rows = (data ?? []).map((r) => {
    const e = r.source_exams as unknown as { org_label: string | null; year: number; cargo: string | null; exam_boards: unknown };
    const support = (r.support_text as string | null) ?? null;
    const stem = r.stem as string;
    return {
      id: r.id as string,
      // O texto de apoio vem separado (painel recolhível); o enunciado fica só com a pergunta.
      stem: support && stem.startsWith(support) ? stem.slice(support.length).trim() : stem,
      options: r.options as string[],
      board: (e.exam_boards as { name: string } | null)?.name ?? null,
      topicTitle: [AREAS[(r.area as Area) ?? "especificos"] ?? (r.part_name as string) ?? "", (r.subtopic as string | null) ?? ""]
        .filter(Boolean)
        .join(" › "),
      userTopicId: null,
      partName: (r.part_name as string | null) ?? "",
      supportText: support,
      sourceLabel: LABEL(e),
      answerLabel:
        (r.answer_source === "gabarito" ? `Gabarito oficial da banca (${e.year})` : "Resposta conferida pela equipe") +
        (lawMayBeOutdated(r.area as string, e.year) ? ` · ⚠️ Prova de ${e.year}: a lei pode ter mudado desde então; confira a redação atual.` : ""),
    };
  });
  if (p.ids) {
    const order = new Map(p.ids.map((id, i) => [id, i]));
    rows.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }
  return rows;
}
