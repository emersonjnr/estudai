import "server-only";
import { getActiveExam } from "./queries";
import { log } from "@/lib/log";
import type { History, PoolItem } from "@/domain/question-block";

/**
 * Banco de questões do edital ativo: questões aprovadas da plataforma ligadas aos assuntos do aluno.
 * Lido com a sessão do aluno (RLS + grant de colunas): gabarito e explicação NÃO vêm aqui.
 */
export async function getQuestionBank() {
  const { supabase, userId, exam } = await getActiveExam();
  const { data: parts, error } = await supabase
    .from("user_parts")
    .select("id, name, color, sort, user_topics(id, topic_id, title, priority)")
    .eq("user_exam_id", exam.id)
    .order("sort");
  if (error) log.error("db.qbank_parts", { user: userId, code: error.code });

  type UT = { id: string; topic_id: string | null; title: string; priority: "alta" | "media" | "baixa" | null };
  const topicInfo = new Map<string, { userTopicId: string; title: string; partId: string; priority: UT["priority"] }>();
  for (const p of parts ?? []) {
    for (const t of (p.user_topics ?? []) as UT[]) {
      if (t.topic_id && !topicInfo.has(t.topic_id))
        topicInfo.set(t.topic_id, { userTopicId: t.id, title: t.title, partId: p.id as string, priority: t.priority });
    }
  }
  const topicIds = [...topicInfo.keys()];

  const [pool, attempts, favs] = await Promise.all([
    topicIds.length
      ? supabase.from("questions").select("id, topic_id").eq("status", "aprovada").is("owner_id", null).in("topic_id", topicIds)
      : Promise.resolve({ data: [] as { id: string; topic_id: string }[], error: null }),
    supabase.from("question_attempts").select("question_id, correct, answered_at").order("answered_at"),
    supabase.from("question_favorites").select("question_id"),
  ]);
  for (const [name, r] of Object.entries({ pool, attempts, favs }))
    if (r.error) log.error("db.qbank", { user: userId, part: name, code: r.error.code });

  const items: PoolItem[] = (pool.data ?? []).map((q) => {
    const t = topicInfo.get(q.topic_id as string)!;
    return { id: q.id as string, topicId: q.topic_id as string, partId: t.partId, priority: t.priority };
  });
  const poolIds = new Set(items.map((i) => i.id));
  const last = new Map<string, boolean>();
  const perTopic = new Map<string, { q: number; ok: number }>();
  const topicOfQ = new Map(items.map((i) => [i.id, i.topicId]));
  for (const a of attempts.data ?? []) {
    last.set(a.question_id as string, a.correct as boolean);
    const t = topicOfQ.get(a.question_id as string);
    if (!t) continue;
    const s = perTopic.get(t) ?? { q: 0, ok: 0 };
    s.q++;
    if (a.correct) s.ok++;
    perTopic.set(t, s);
  }
  const history: History = {
    last,
    favorites: new Set((favs.data ?? []).map((f) => f.question_id as string).filter((id) => poolIds.has(id))),
    topicAccuracy: new Map([...perTopic].map(([t, s]) => [t, s.ok / s.q])),
  };
  const answeredInPool = (attempts.data ?? []).filter((a) => poolIds.has(a.question_id as string));
  return {
    supabase,
    userId,
    exam,
    parts: (parts ?? []).map((p) => ({ id: p.id as string, name: p.name as string, color: p.color as string })),
    topicInfo,
    pool: items,
    history,
    perTopic,
    totals: { answered: answeredInPool.length, correct: answeredInPool.filter((a) => a.correct).length },
  };
}

export interface BlockQuestion {
  id: string;
  stem: string;
  options: string[];
  board: string | null;
  topicTitle: string;
  userTopicId: string | null;
  partName: string;
}

/** As questões do bloco, na ordem dos ids. Sem gabarito. */
export async function loadBlock(ids: string[]): Promise<{ questions: BlockQuestion[]; favorites: string[] }> {
  const bank = await getQuestionBank();
  const allowed = ids.filter((id) => bank.pool.some((p) => p.id === id)).slice(0, 20);
  if (!allowed.length) return { questions: [], favorites: [] };
  const { data, error } = await bank.supabase.from("questions").select("id, topic_id, stem, options, exam_boards(name)").in("id", allowed);
  if (error) log.error("db.qblock", { user: bank.userId, code: error.code });
  const partName = new Map(bank.parts.map((p) => [p.id, p.name]));
  const byId = new Map((data ?? []).map((q) => [q.id as string, q]));
  const questions = allowed.flatMap((id) => {
    const q = byId.get(id);
    if (!q) return [];
    const t = bank.topicInfo.get(q.topic_id as string);
    return [
      {
        id,
        stem: q.stem as string,
        options: q.options as string[],
        board: (q.exam_boards as unknown as { name: string } | null)?.name ?? null,
        topicTitle: t?.title ?? "",
        userTopicId: t?.userTopicId ?? null,
        partName: t ? (partName.get(t.partId) ?? "") : "",
      },
    ];
  });
  return { questions, favorites: allowed.filter((id) => bank.history.favorites.has(id)) };
}
