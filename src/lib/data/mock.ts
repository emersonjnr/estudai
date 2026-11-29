/**
 * Simulado no formato da prova. Escritas e leitura do gabarito com a chave secreta (o aluno não lê correct_index).
 * Toda função recebe o userId já autenticado e confere a posse do simulado.
 */
import { createClient as createSb, type SupabaseClient } from "@supabase/supabase-js";
import { selectMock, type PartSpec } from "@/domain/mock-select";
import { scoreExam } from "@/domain/score";
import { canStartMock } from "@/domain/quota";
import { daysBetween, todayISO } from "@/domain/study";
import { getAccessFor } from "./access-core";
import { log } from "@/lib/log";

if (typeof window !== "undefined") throw new Error("mock.ts é só para o servidor.");

const admin = () =>
  createSb(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

export class MockError extends Error {}

/** Cria um simulado a partir do "Meu Edital" ativo. */
export async function startMock(userClient: SupabaseClient, userId: string): Promise<string> {
  const db = admin();
  const { data: ue } = await db
    .from("user_exams")
    .select("id, title, exam_date, exam_id, exams(board_id, duration_minutes, min_score_pct)")
    .eq("user_id", userId)
    .eq("is_current", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!ue) throw new MockError("Monte seu edital primeiro.");

  const access = await getAccessFor(userClient, userId);
  const { count: done } = await db.from("mock_exams").select("id", { count: "exact", head: true }).eq("user_id", userId);
  const days = ue.exam_date ? daysBetween(todayISO(), ue.exam_date) : null;
  const rule = canStartMock(access.level, days != null && days >= 0 ? days : null, done ?? 0);
  if (!rule.allowed) throw new MockError(rule.reason!);

  const { data: parts } = await db
    .from("user_parts")
    .select("id, name, questions_count, weight, sort, user_topics(topic_id, title, priority)")
    .eq("user_exam_id", ue.id)
    .order("sort");
  const specs: PartSpec[] = (parts ?? [])
    .filter((p) => (p.questions_count ?? 0) > 0)
    .map((p) => ({
      name: p.name,
      questions: p.questions_count!,
      weight: Number(p.weight ?? 1),
      topics: ((p.user_topics ?? []) as { topic_id: string | null; title: string; priority: "alta" | "media" | "baixa" | null }[])
        .filter((t) => t.topic_id)
        .map((t) => ({ topicId: t.topic_id!, title: t.title, priority: t.priority })),
    }));
  if (!specs.length) throw new MockError("Seu edital não tem o número de questões por parte. Simulados funcionam com editais do catálogo.");

  const topicIds = [...new Set(specs.flatMap((s) => s.topics.map((t) => t.topicId)))];
  const [{ data: pool }, { data: seen }] = await Promise.all([
    db.from("questions").select("id, topic_id, board_id").eq("status", "aprovada").is("owner_id", null).in("topic_id", topicIds),
    db.from("question_attempts").select("question_id").eq("user_id", userId),
  ]);
  const seenSet = new Set((seen ?? []).map((s) => s.question_id));
  const exam = ue.exams as unknown as { board_id: string | null; duration_minutes: number | null; min_score_pct: number | null } | null;
  const { picked, shortfall } = selectMock(
    specs,
    (pool ?? []).map((q) => ({ id: q.id, topicId: q.topic_id, boardId: q.board_id, seen: seenSet.has(q.id) })),
    exam?.board_id ?? null,
  );
  if (picked.length < 5) {
    throw new MockError(
      `O banco de questões revisadas para o seu edital ainda é pequeno (${picked.length} questões). Estamos aumentando: volte em breve!`,
    );
  }

  const full = specs.reduce((s, p) => s + p.questions, 0);
  const share = picked.length / full; // simulado menor que a prova real → tempo proporcional
  const base = exam?.duration_minutes ? Math.round(exam.duration_minutes * share) : picked.length * 3;
  // Tempo adicional (acessibilidade): proporcional também, como na prova.
  const { data: prof } = await db.from("profiles").select("extra_time_minutes").eq("user_id", userId).maybeSingle();
  const extra = Math.round((prof?.extra_time_minutes ?? 0) * share);
  const duration = Math.max(15, base) + extra;
  const { data: mock, error } = await db
    .from("mock_exams")
    .insert({
      user_id: userId,
      user_exam_id: ue.id,
      title: `Simulado · ${ue.title}`,
      duration_minutes: duration,
      min_score_pct: exam?.min_score_pct ?? null,
      shortfall,
    })
    .select("id")
    .single();
  if (error || !mock) throw new MockError("Não consegui montar o simulado agora.");
  const items = picked.map((p, i) => ({
    mock_exam_id: mock.id,
    position: i + 1,
    user_id: userId,
    question_id: p.questionId,
    part_name: p.partName,
    part_weight: p.partWeight,
    topic_title: p.topicTitle,
  }));
  const ins = await db.from("mock_exam_items").insert(items);
  if (ins.error) throw new MockError("Não consegui montar o simulado agora.");
  log.info("mock.started", { user: userId, n: picked.length, shortfall });
  return mock.id;
}

async function ownMock(userId: string, mockId: string) {
  const { data } = await admin().from("mock_exams").select("*").eq("id", mockId).eq("user_id", userId).maybeSingle();
  return data;
}

const expired = (m: { started_at: string; duration_minutes: number }) =>
  Date.now() > new Date(m.started_at).getTime() + m.duration_minutes * 60_000 + 30_000; // 30 s de folga

export async function answerItem(userId: string, mockId: string, position: number, chosen: number | null) {
  const m = await ownMock(userId, mockId);
  if (!m || m.status !== "em_andamento") throw new MockError("Este simulado já foi entregue.");
  if (expired(m)) {
    await finishMock(userId, mockId);
    throw new MockError("O tempo acabou! Entregamos seu simulado.");
  }
  await admin()
    .from("mock_exam_items")
    .update({ chosen_index: chosen })
    .eq("mock_exam_id", mockId)
    .eq("position", position)
    .eq("user_id", userId);
}

/** Corrige no servidor (idempotente: só o 1º "entregar" calcula). */
export async function finishMock(userId: string, mockId: string) {
  const db = admin();
  const { data: m } = await db
    .from("mock_exams")
    .update({ status: "concluido", finished_at: new Date().toISOString() })
    .eq("id", mockId)
    .eq("user_id", userId)
    .eq("status", "em_andamento")
    .select("id, min_score_pct")
    .maybeSingle();
  if (!m) return;
  const { data: items } = await db
    .from("mock_exam_items")
    .select("position, question_id, chosen_index, part_name, part_weight, questions(correct_index)")
    .eq("mock_exam_id", mockId);
  const graded = (items ?? []).map((it) => {
    const correctIndex = (it.questions as unknown as { correct_index: number }).correct_index;
    return { ...it, correct: it.chosen_index != null && it.chosen_index === correctIndex };
  });
  for (const g of graded) {
    await db.from("mock_exam_items").update({ correct: g.correct }).eq("mock_exam_id", mockId).eq("position", g.position);
  }
  const byPart = new Map<string, { questions: number; weight: number; correct: number }>();
  for (const g of graded) {
    const p = byPart.get(g.part_name) ?? { questions: 0, weight: Number(g.part_weight), correct: 0 };
    p.questions++;
    if (g.correct) p.correct++;
    byPart.set(g.part_name, p);
  }
  const result = scoreExam(
    [...byPart].map(([name, p]) => ({ name, ...p })),
    m.min_score_pct != null ? Number(m.min_score_pct) : null,
  );
  await db.from("mock_exams").update({ result }).eq("id", mockId);
  // Alimenta pontos fracos e "já vistas".
  await db.from("question_attempts").insert(
    graded.map((g) => ({ user_id: userId, question_id: g.question_id, chosen_index: g.chosen_index, correct: g.correct })),
  );
  log.info("mock.finished", { user: userId, pct: result.pct });
}

/** Para fazer a prova: SEM gabarito. Para o resultado: com gabarito e explicação. */
export async function loadMock(userId: string, mockId: string) {
  let m = await ownMock(userId, mockId);
  if (!m) return null;
  if (m.status === "em_andamento" && expired(m)) {
    await finishMock(userId, mockId);
    m = await ownMock(userId, mockId);
  }
  const done = m!.status === "concluido";
  const { data: items } = await admin()
    .from("mock_exam_items")
    .select(`position, part_name, topic_title, chosen_index, correct, questions(stem, options${done ? ", correct_index, explanation" : ""})`)
    .eq("mock_exam_id", mockId)
    .order("position");
  return {
    mock: m!,
    items: (items ?? []).map((it) => {
      const q = it.questions as unknown as { stem: string; options: string[]; correct_index?: number; explanation?: string | null };
      return {
        position: it.position,
        part: it.part_name,
        topic: it.topic_title,
        chosen: it.chosen_index,
        correct: it.correct,
        stem: q.stem,
        options: q.options,
        correctIndex: done ? (q.correct_index ?? null) : null,
        explanation: done ? (q.explanation ?? null) : null,
      };
    }),
  };
}
