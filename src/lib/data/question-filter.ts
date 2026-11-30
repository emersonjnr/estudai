import "server-only";
import { requireUser } from "@/lib/supabase/server";
import { AREAS } from "@/domain/areas";
import type { FilterItem, Origin } from "@/domain/question-filter";
import { getQuestionBank } from "./questions";
import { pastOverview } from "./past-exams";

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
export async function getFilterPool(origem: Origin): Promise<FilterPool> {
  return origem === "ineditas" ? ineditas() : provas();
}

async function provas(): Promise<FilterPool> {
  const { exams, last, questions: qs } = await pastOverview();
  const meta = new Map(exams.map((e) => [e.id, e]));
  const items: FilterItem[] = qs.flatMap((q) => {
    const e = meta.get(q.source_exam_id);
    if (!e) return []; // prova com poucas questões prontas ainda não aparece
    return [{ id: q.id, materia: q.area && q.area in AREAS ? q.area : "especificos", assunto: null, banca: e.board, ano: e.year, prova: e.id }];
  });
  return {
    origem: "provas",
    items,
    last,
    materiaLabel: new Map(Object.entries(AREAS)),
    assuntos: [],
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
