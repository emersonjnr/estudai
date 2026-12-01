"use server";

/**
 * Todas as gravações do app. Cliente do usuário (RLS): cada aluno só altera o que é dele.
 * Entrada sempre validada com zod. Erros vão para o log (sem conteúdo do aluno).
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { sanitizeNotes } from "@/lib/sanitize";
import { log } from "@/lib/log";
import { reviewCard } from "@/domain/srs";
import { todayISO } from "@/domain/study";
import { blockedReason } from "./access";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Bloqueia criação/edição no modo leitura (período grátis acabou e não assinou). Apagar continua liberado. */
async function gate(supabase: SupabaseClient, userId: string): Promise<{ ok: false; message: string } | null> {
  const reason = await blockedReason(supabase, userId, "estudar");
  if (reason) log.info("paywall.blocked", { user: userId, feature: "estudar" });
  return reason ? { ok: false, message: reason } : null;
}

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };
const FAIL: ActionResult = { ok: false, message: "Não consegui salvar agora. Já registramos o problema; tente de novo em instantes." };

const uuid = z.uuid();
const text = (max: number) => z.string().trim().min(1, "Escreva alguma coisa.").max(max);
const optionalDate = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null);

function fail(event: string, userId: string, error: { code?: string; message?: string } | null): ActionResult {
  log.error(event, { user: userId, code: error?.code ?? null });
  return FAIL;
}

// ---------------- Onboarding ----------------
const startSchema = z.object({
  mode: z.enum(["catalogo", "manual"]),
  keep: z.enum(["substituir", "adicionar"]).default("substituir"),
  examId: z.string().optional(),
  title: z.string().optional(),
  examDate: optionalDate,
  hours: z.coerce.number().min(0.5).max(12),
  name: z.string().trim().max(60).optional(),
});

export async function startExam(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const parsed = startSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Confira os campos: falta escolher o concurso ou as horas por dia." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const p = parsed.data;

  if (p.mode === "catalogo") {
    if (!uuid.safeParse(p.examId).success) return { ok: false, message: "Escolha um concurso da lista." };
    const { error } = await supabase.rpc("create_user_exam_from_catalog", {
      p_exam_id: p.examId,
      p_exam_date: p.examDate,
      p_keep_others: p.keep === "adicionar",
    });
    if (error?.message.includes("limite_editais")) return { ok: false, message: LIMIT_MSG };
    if (error) return fail("onboarding.catalog_failed", userId, error);
  } else {
    const title = text(120).safeParse(p.title);
    if (!title.success) return { ok: false, message: "Dê um nome para o seu edital (ex.: Professor PEB I – Guarujá)." };
    const { error } = await supabase.rpc("create_manual_user_exam", {
      p_title: title.data,
      p_exam_date: p.examDate,
      p_keep_others: p.keep === "adicionar",
    });
    if (error?.message.includes("limite_editais")) return { ok: false, message: LIMIT_MSG };
    if (error) return fail("onboarding.manual_failed", userId, error);
  }
  await supabase
    .from("profiles")
    .update({ hours_per_day: p.hours, ...(p.name ? { display_name: p.name } : {}) })
    .eq("user_id", userId);
  log.info("onboarding.done", { user: userId, mode: p.mode });
  redirect("/edital");
}

const LIMIT_MSG =
  'Seu plano permite estudar 1 concurso por vez. Escolha "substituir o atual" ou assine o plano com IA+ para estudar até 3 ao mesmo tempo.';

/** Abre outro concurso da lista (ou reativa um arquivado, se couber no plano). */
export async function switchExam(userExamId: string): Promise<ActionResult> {
  if (!uuid.safeParse(userExamId).success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.rpc("switch_user_exam", { p_id: userExamId });
  if (error?.message.includes("limite_editais")) return { ok: false, message: LIMIT_MSG };
  if (error) return fail("concursos.switch_failed", userId, error);
  revalidatePath("/", "layout");
  return { ok: true, message: "Pronto! Esse é o concurso aberto agora." };
}

/** Tira da lista (fica no arquivo, com caderno e cards salvos). */
export async function archiveExam(userExamId: string): Promise<ActionResult> {
  if (!uuid.safeParse(userExamId).success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.rpc("archive_user_exam", { p_id: userExamId });
  if (error) return fail("concursos.archive_failed", userId, error);
  revalidatePath("/", "layout");
  return { ok: true, message: "Concurso arquivado. Tudo continua salvo." };
}

/** Data da prova definida pelo aluno (quando o edital ainda não marcou, ou mudou). Vazio = sem data. */
export async function setExamDate(userExamId: string, date: string): Promise<ActionResult> {
  const d = optionalDate.safeParse(date);
  if (!uuid.safeParse(userExamId).success || !d.success) return { ok: false, message: "Data inválida." };
  if (d.data && d.data <= todayISO()) return { ok: false, message: "Escolha uma data a partir de amanhã." };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("user_exams").update({ exam_date: d.data }).eq("id", userExamId).eq("user_id", userId);
  if (error) return fail("concursos.date_failed", userId, error);
  revalidatePath("/", "layout");
  return { ok: true, message: d.data ? "Data da prova salva. O plano já foi refeito." : "Data removida. O plano segue sem reta final." };
}

/** Tempo adicional no simulado (acessibilidade). Não passa pela trava de plano: é um direito, não um recurso pago. */
export async function saveExtraTime(minutes: number): Promise<ActionResult> {
  const v = z.number().int().min(0).max(180).safeParse(minutes);
  if (!v.success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ extra_time_minutes: v.data }).eq("user_id", userId);
  if (error) return fail("a11y.extra_time_failed", userId, error);
  return { ok: true, message: v.data ? "Tempo adicional salvo. Vale nos próximos simulados." : "Sem tempo adicional." };
}

export async function markNotificationRead(id: string): Promise<ActionResult> {
  if (!uuid.safeParse(id).success) return FAIL;
  const { supabase } = await requireUser();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/");
  return { ok: true };
}

// ---------------- Partes ----------------
export async function addPart(examId: string, name: string): Promise<ActionResult> {
  const v = z.object({ examId: uuid, name: text(120) }).safeParse({ examId, name });
  if (!v.success) return { ok: false, message: "Escreva o nome da parte." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { count } = await supabase.from("user_parts").select("id", { count: "exact", head: true }).eq("user_exam_id", examId);
  const colors = ["blue", "purple", "green", "orange", "teal", "pink"];
  const { error } = await supabase
    .from("user_parts")
    .insert({ user_exam_id: examId, name: v.data.name, sort: (count ?? 0) + 1, color: colors[(count ?? 0) % colors.length] });
  if (error) return fail("edital.add_part", userId, error);
  revalidatePath("/edital");
  return { ok: true };
}

export async function renamePart(partId: string, name: string): Promise<ActionResult> {
  const v = z.object({ partId: uuid, name: text(120) }).safeParse({ partId, name });
  if (!v.success) return { ok: false, message: "Escreva o nome da parte." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { error } = await supabase.from("user_parts").update({ name: v.data.name }).eq("id", partId);
  if (error) return fail("edital.rename_part", userId, error);
  revalidatePath("/edital");
  return { ok: true };
}

export async function deletePart(partId: string): Promise<ActionResult> {
  if (!uuid.safeParse(partId).success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("user_parts").delete().eq("id", partId);
  if (error) return fail("edital.delete_part", userId, error);
  revalidatePath("/edital");
  return { ok: true, message: "Parte apagada." };
}

// ---------------- Assuntos ----------------
export async function addTopic(partId: string, title: string): Promise<ActionResult> {
  const v = z.object({ partId: uuid, title: text(200) }).safeParse({ partId, title });
  if (!v.success) return { ok: false, message: "Escreva o assunto." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { error } = await supabase.from("user_topics").insert({ user_part_id: partId, title: v.data.title });
  if (error) return fail("edital.add_topic", userId, error);
  revalidatePath("/edital");
  return { ok: true };
}

export async function deleteTopic(topicId: string): Promise<ActionResult> {
  if (!uuid.safeParse(topicId).success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("user_topics").delete().eq("id", topicId);
  if (error) return fail("edital.delete_topic", userId, error);
  revalidatePath("/edital");
  redirect("/edital");
}

// ---------------- Ordem do edital ----------------
/** Troca de lugar com o vizinho (dir -1 = sobe, 1 = desce) e renumera a lista inteira (1..n). */
async function moveIn(supabase: SupabaseClient, table: "user_parts" | "user_topics", ids: string[], id: string, dir: -1 | 1) {
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return null;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let k = 0; k < ids.length; k++) {
    const { error } = await supabase
      .from(table)
      .update({ sort: k + 1 })
      .eq("id", ids[k]);
    if (error) return error;
  }
  return null;
}

export async function moveEditalItem(kind: "parte" | "assunto", id: string, dir: -1 | 1): Promise<ActionResult> {
  if (!uuid.safeParse(id).success || (dir !== -1 && dir !== 1) || (kind !== "parte" && kind !== "assunto")) return FAIL;
  const { supabase, userId } = await requireUser();
  let ids: string[] = [];
  if (kind === "parte") {
    const { data: p } = await supabase.from("user_parts").select("user_exam_id").eq("id", id).maybeSingle();
    if (!p) return FAIL;
    const { data } = await supabase.from("user_parts").select("id").eq("user_exam_id", p.user_exam_id).order("sort").order("id");
    ids = (data ?? []).map((r) => r.id as string);
  } else {
    const { data: t } = await supabase.from("user_topics").select("user_part_id").eq("id", id).maybeSingle();
    if (!t) return FAIL;
    const { data } = await supabase
      .from("user_topics")
      .select("id")
      .eq("user_part_id", t.user_part_id)
      .order("sort", { ascending: true, nullsFirst: false })
      .order("created_at");
    ids = (data ?? []).map((r) => r.id as string);
  }
  const error = await moveIn(supabase, kind === "parte" ? "user_parts" : "user_topics", ids, id, dir);
  if (error) return fail("edital.move", userId, error);
  revalidatePath("/edital");
  revalidatePath("/jornada");
  revalidatePath("/");
  return { ok: true };
}

/** Como a Jornada usa a ordem: 'peso' (equilibrado pelo peso da prova) ou 'minha' (uma parte de cada vez). */
export async function setPlanOrder(order: "peso" | "minha"): Promise<ActionResult> {
  if (order !== "peso" && order !== "minha") return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ plan_order: order }).eq("user_id", userId);
  if (error) return fail("edital.plan_order", userId, error);
  revalidatePath("/edital");
  revalidatePath("/jornada");
  revalidatePath("/");
  return { ok: true };
}

const topicPatch = z
  .object({
    title: text(200),
    status: z.enum(["nao", "estudando", "revisar", "dominado"]),
    priority: z.enum(["alta", "media", "baixa"]).nullable(),
    rev_24h: z.boolean(),
    rev_7d: z.boolean(),
    rev_30d: z.boolean(),
  })
  .partial();

export async function updateTopic(topicId: string, patch: z.input<typeof topicPatch>): Promise<ActionResult> {
  const v = topicPatch.safeParse(patch);
  if (!uuid.safeParse(topicId).success || !v.success) return FAIL;
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { error } = await supabase.from("user_topics").update(v.data).eq("id", topicId);
  if (error) return fail("edital.update_topic", userId, error);
  revalidatePath(`/edital/${topicId}`);
  revalidatePath("/edital");
  return { ok: true };
}

// ---------------- Caderno ----------------
export async function saveNotes(topicId: string, html: string): Promise<ActionResult> {
  if (!uuid.safeParse(topicId).success || typeof html !== "string") return FAIL;
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const clean = sanitizeNotes(html);
  const { error } = await supabase
    .from("notes")
    .upsert({ user_topic_id: topicId, html: clean, updated_at: new Date().toISOString() }, { onConflict: "user_topic_id" });
  if (error) return fail("caderno.save", userId, error);
  return { ok: true };
}

// ---------------- Cards ----------------
const cardSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("flash"), topicId: uuid, question: text(1000), answer: text(3000) }),
  z.object({
    type: z.literal("mc"),
    topicId: uuid,
    question: text(2000),
    options: z.array(z.string().trim().min(1).max(600)).min(2).max(5),
    correctIndex: z.number().int().min(0).max(4),
    explanation: z.string().trim().max(2000).optional(),
  }),
]);

export async function createCard(input: z.input<typeof cardSchema>): Promise<ActionResult> {
  const v = cardSchema.safeParse(input);
  if (!v.success) return { ok: false, message: "Preencha a pergunta e a resposta (na múltipla escolha, marque a certa)." };
  const c = v.data;
  if (c.type === "mc" && c.correctIndex >= c.options.length) return { ok: false, message: "Marque qual alternativa é a certa." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { error } = await supabase.from("cards").insert(
    c.type === "flash"
      ? { user_topic_id: c.topicId, type: "flash", question: c.question, answer: c.answer }
      : {
          user_topic_id: c.topicId,
          type: "mc",
          question: c.question,
          options: c.options,
          correct_index: c.correctIndex,
          explanation: c.explanation || null,
        },
  );
  if (error) return fail("cards.create", userId, error);
  revalidatePath(`/edital/${c.topicId}`);
  return { ok: true, message: "Card criado! 🃏" };
}

export async function deleteCard(cardId: string, topicId: string): Promise<ActionResult> {
  if (!uuid.safeParse(cardId).success) return FAIL;
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("cards").delete().eq("id", cardId);
  if (error) return fail("cards.delete", userId, error);
  revalidatePath(`/edital/${topicId}`);
  return { ok: true };
}

export async function gradeCard(cardId: string, grade: "errei" | "quase" | "acertei", typedAnswer?: string) {
  if (!uuid.safeParse(cardId).success || !["errei", "quase", "acertei"].includes(grade)) return { ok: false as const };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const { data: card, error } = await supabase.from("cards").select("srs").eq("id", cardId).maybeSingle<{ srs: unknown }>();
  if (error || !card) {
    log.error("treino.grade_load", { user: userId, code: error?.code ?? "not_found" });
    return { ok: false as const };
  }
  const outcome = await reviewCard(card.srs, grade);
  const [upd, rev] = await Promise.all([
    supabase.from("cards").update({ srs: outcome.srs, due: outcome.due.toISOString() }).eq("id", cardId),
    supabase.from("card_reviews").insert({ card_id: cardId, grade, typed_answer: typedAnswer?.slice(0, 3000) || null }),
  ]);
  if (upd.error || rev.error) {
    log.error("treino.grade_save", { user: userId, code: upd.error?.code ?? rev.error?.code ?? null });
    return { ok: false as const };
  }
  return { ok: true as const, level: outcome.level, due: outcome.due.toISOString(), repeatToday: outcome.repeatToday };
}

// ---------------- Sessão do Método Reverso ----------------
const sessionSchema = z.object({
  topicId: uuid,
  steps: z.array(z.boolean()).length(3),
  questions: z.coerce.number().int().min(0).max(500),
  correct: z.coerce.number().int().min(0).max(500),
  minutes: z.coerce.number().int().min(0).max(600).optional(),
});

export async function finishSession(input: z.input<typeof sessionSchema>): Promise<ActionResult> {
  const v = sessionSchema.safeParse(input);
  if (!v.success) return { ok: false, message: "Escolha o assunto do dia." };
  const s = v.data;
  if (s.correct > s.questions) return { ok: false, message: "Os acertos não podem passar do número de questões." };
  const { supabase, userId } = await requireUser();
  const blocked = await gate(supabase, userId);
  if (blocked) return blocked;
  const today = todayISO();
  const { error } = await supabase.from("study_sessions").insert({
    user_topic_id: s.topicId,
    day: today,
    steps_done: s.steps,
    questions_count: s.questions,
    correct_count: s.correct,
    minutes: s.minutes ?? null,
  });
  if (error) return fail("sessao.finish", userId, error);

  // 1ª sessão do assunto: liga os carimbos de revisão e tira de "Não iniciado".
  const { data: t } = await supabase.from("user_topics").select("status, first_session_on").eq("id", s.topicId).maybeSingle();
  if (t) {
    const patch: Record<string, unknown> = {};
    if (!t.first_session_on) patch.first_session_on = today;
    if (t.status === "nao") patch.status = "estudando";
    if (Object.keys(patch).length) await supabase.from("user_topics").update(patch).eq("id", s.topicId);
  }
  log.info("sessao.done", { user: userId, q: s.questions, ok: s.correct, steps: s.steps.filter(Boolean).length });
  revalidatePath("/");
  return { ok: true, message: "Sessão concluída! 🎉 Seu progresso foi salvo." };
}

const weekSchema = z.array(z.number().int().min(0).max(720)).length(7);

/** Jornada: minutos de estudo por dia da semana (domingo = 0). Também atualiza horas/dia e dias de estudo do perfil. */
export async function saveWeek(minutes: number[]): Promise<ActionResult> {
  const v = weekSchema.safeParse(minutes);
  if (!v.success) return { ok: false, message: "Confira o tempo de cada dia (até 12 horas)." };
  const days = v.data.flatMap((m, d) => (m > 0 ? [d] : []));
  if (!days.length) return { ok: false, message: "Escolha pelo menos um dia de estudo." };
  const { supabase, userId } = await requireUser();
  const avgHours = Math.round((v.data.reduce((a, b) => a + b, 0) / days.length / 60) * 2) / 2;
  const { error } = await supabase
    .from("profiles")
    .update({ week_minutes: v.data, study_weekdays: days, hours_per_day: Math.min(12, Math.max(0.5, avgHours)) })
    .eq("user_id", userId);
  if (error) return fail("jornada.save_week", userId, error);
  revalidatePath("/jornada");
  revalidatePath("/");
  return { ok: true, message: "Tempo salvo. O plano foi refeito a partir de hoje." };
}

/** Flashcards: teto de cards NOVOS por dia (null = sem teto). */
export async function saveNewCap(cap: number | null): Promise<ActionResult> {
  const v = z.number().int().min(1).max(999).nullable().safeParse(cap);
  if (!v.success) return { ok: false, message: "Valor inválido." };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ cards_new_cap: v.data }).eq("user_id", userId);
  if (error) return fail("flash.save_cap", userId, error);
  revalidatePath("/treinar");
  return { ok: true };
}
