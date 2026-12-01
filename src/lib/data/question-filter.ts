import "server-only";
import { requireUser } from "@/lib/supabase/server";
import { AREAS, type Area } from "@/domain/areas";
import { PAST_TOPICS, subtopicKey } from "@/domain/past-topics";
import type { FilterItem, Origin } from "@/domain/question-filter";
import { getQuestionBank } from "./questions";
import { careerAreas, pastOverview } from "./past-exams";

export interface FilterPool {
  origem: Origin;
  items: FilterItem[];
  /** Última resposta do aluno em cada questão. */
  last: Map<string, boolean>;
  materiaLabel: Map<string, string>;
  /** Inéditas: assunto → nome e matéria (parte). */
  assuntos: { id: string; title: string; materia: string }[];
  /** Provas anteriores: prova → rótulo. */
  provas: { id: string; label: string }[];
  examTitle: string;
}

/** Todas as questões que o aluno pode resolver numa origem, com os metadados para filtrar. Sem gabarito. */
export async function getFilterPool(origem: Origin, opts: { todas?: boolean } = {}): Promise<FilterPool> {
  if (origem === "todas") return todas(!!opts.todas);
  return origem === "ineditas" ? ineditas() : provas(!!opts.todas);
}

/**
 * Provas anteriores + inéditas num pool só. A inédita entra pela matéria e assunto de prova ligados ao assunto do edital
 * (topics.past_area / past_subtopics); sem ligação, fica em "Conhecimentos específicos".
 */
async function todas(outrosCargos: boolean): Promise<FilterPool> {
  const [p, i, bank] = await Promise.all([provas(outrosCargos), ineditas(), getQuestionBank()]);
  const topicIds = [...bank.topicInfo.keys()];
  const map = new Map<string, { area: string; sub: string | null }>();
  for (let k = 0; k < topicIds.length; k += 300) {
    const { data } = await bank.supabase
      .from("topics")
      .select("id, past_area, past_subtopics")
      .in("id", topicIds.slice(k, k + 300));
    for (const t of data ?? []) {
      const area = t.past_area && t.past_area in AREAS ? (t.past_area as string) : "especificos";
      map.set(t.id as string, { area, sub: ((t.past_subtopics as string[] | null) ?? [])[0] ?? null });
    }
  }
  const topicOf = new Map(bank.pool.map((q) => [q.id, q.topicId]));
  const banco: FilterItem[] = i.items.map((q) => {
    const m = map.get(topicOf.get(q.id) ?? "") ?? { area: "especificos", sub: null };
    return { ...q, materia: m.area, assunto: m.sub ? subtopicKey(m.area, m.sub) : null, kind: "banco" };
  });
  const known = new Set(p.assuntos.map((a) => a.id));
  const extra = [...map.values()].flatMap((m) =>
    m.sub && !known.has(subtopicKey(m.area, m.sub)) ? [{ id: subtopicKey(m.area, m.sub), title: m.sub, materia: m.area }] : [],
  );
  return {
    ...p,
    origem: "todas",
    items: [...p.items.map((q) => ({ ...q, kind: "provas" as const })), ...banco],
    last: new Map([...p.last, ...i.last]),
    assuntos: [...p.assuntos, ...new Map(extra.map((a) => [a.id, a])).values()],
    examTitle: i.examTitle,
  };
}

async function provas(todas: boolean): Promise<FilterPool> {
  const [{ exams, last, questions: all }, mine] = await Promise.all([pastOverview(), careerAreas()]);
  // Só as matérias da carreira do aluno, a não ser que ele peça as de outros cargos.
  const qs = todas ? all : all.filter((q) => mine.includes((q.area ?? "especificos") as Area));
  const meta = new Map(exams.map((e) => [e.id, e]));
  const items: FilterItem[] = qs.flatMap((q) => {
    const e = meta.get(q.source_exam_id);
    if (!e) return []; // prova com poucas questões prontas ainda não aparece
    const materia = q.area && q.area in AREAS ? q.area : "especificos";
    return [{ id: q.id, materia, assunto: q.subtopic ? subtopicKey(materia, q.subtopic) : null, banca: e.board, ano: e.year, prova: e.id }];
  });
  // Assuntos que têm questão, na ordem da lista de cada matéria (as matérias sem lista, em ordem alfabética).
  const seen = new Map<string, { id: string; title: string; materia: string }>();
  for (const q of qs) {
    if (!q.subtopic) continue;
    const materia = q.area && q.area in AREAS ? q.area : "especificos";
    const id = subtopicKey(materia, q.subtopic);
    if (!seen.has(id)) seen.set(id, { id, title: q.subtopic, materia });
  }
  const rank = (a: { title: string; materia: string }) => {
    const i = PAST_TOPICS[a.materia as Area]?.indexOf(a.title) ?? -1;
    return i < 0 ? 999 : i;
  };
  const assuntos = [...seen.values()].sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "pt-BR"));
  return {
    origem: "provas",
    items,
    last,
    materiaLabel: new Map(Object.entries(AREAS)),
    assuntos,
    provas: exams.map((e) => ({ id: e.id, label: [e.cargo ?? e.title, e.org, e.year, e.board].filter(Boolean).join(" · ") })),
    examTitle: "",
  };
}

async function ineditas(): Promise<FilterPool> {
  const bank = await getQuestionBank();
  const ids = bank.pool.map((q) => q.id);
  const boardOf = new Map<string, string | null>();
  for (let i = 0; i < ids.length; i += 300) {
    const { data } = await bank.supabase
      .from("questions")
      .select("id, exam_boards(name)")
      .in("id", ids.slice(i, i + 300));
    for (const q of data ?? []) boardOf.set(q.id as string, (q.exam_boards as unknown as { name: string } | null)?.name ?? null);
  }
  const partName = new Map(bank.parts.map((p) => [p.id, p.name]));
  return {
    origem: "ineditas",
    items: bank.pool.map((q) => ({ id: q.id, materia: q.partId, assunto: q.topicId, banca: boardOf.get(q.id) ?? null, ano: null, prova: null })),
    last: bank.history.last,
    materiaLabel: partName,
    assuntos: [...bank.topicInfo].map(([id, t]) => ({ id, title: t.title, materia: t.partId })),
    provas: [],
    examTitle: bank.exam.title,
  };
}

/** Cadernos salvos do aluno (RLS: só os dele). */
export async function myNotebooks() {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("question_notebooks")
    .select("id, name, query, created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []) as { id: string; name: string; query: string; created_at: string }[];
}
