import "server-only";
import { getActiveExam } from "./queries";
import { getAccess } from "./access";
import { essayRules, type EssayRules } from "@/domain/essay";
import { MONTHLY_QUOTA, monthStartISO } from "@/domain/quota";
import { log } from "@/lib/log";
import type * as corr from "@/ai/prompts/corrigir-redacao";

export interface EssayTheme {
  id: string;
  title: string;
  statement: string;
  tip: string | null;
}
export interface EssayRow {
  id: string;
  theme_id: string | null;
  theme_title: string;
  score: number | null;
  max_score: number | null;
  created_at: string;
}
export type EssayFeedback = corr.Output & { parts: { name: string; max: number; score: number }[]; lines: number; words: number };

/** Regras de redação do concurso aberto (do catálogo; o concurso-modelo vale quando o próprio não tem). */
export async function essayContext() {
  const { supabase, userId, exam } = await getActiveExam();
  if (!exam.exam_id) return { supabase, userId, exam, rules: null as EssayRules | null, examIds: [] as string[] };
  const { data: cat } = await supabase.from("exams").select("id, essay, template_exam_id").eq("id", exam.exam_id).maybeSingle();
  let essay = cat?.essay as Record<string, unknown> | null;
  const examIds = [exam.exam_id, cat?.template_exam_id as string | null].filter(Boolean) as string[];
  if (!essay && cat?.template_exam_id) {
    const { data: tpl } = await supabase.from("exams").select("essay").eq("id", cat.template_exam_id).maybeSingle();
    essay = tpl?.essay as Record<string, unknown> | null;
  }
  return { supabase, userId, exam, rules: essayRules(essay), examIds };
}

export async function getEssayHome() {
  const ctx = await essayContext();
  const { supabase, userId, exam, rules, examIds } = ctx;
  const [themes, essays, access, used] = await Promise.all([
    examIds.length
      ? supabase.from("essay_themes").select("id, title, statement, tip").in("exam_id", examIds).order("sort")
      : Promise.resolve({ data: [] as EssayTheme[], error: null }),
    supabase
      .from("essays")
      .select("id, theme_id, theme_title, score, max_score, created_at")
      .eq("user_exam_id", exam.id)
      .order("created_at", { ascending: false })
      .limit(60),
    getAccess(supabase, userId),
    supabase
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .eq("task", "corrigir_redacao")
      .eq("ok", true)
      .gte("created_at", monthStartISO()),
  ]);
  if (essays.error) log.error("db.essays", { user: userId, code: essays.error.code });
  return {
    exam,
    rules,
    themes: (themes.data ?? []) as EssayTheme[],
    essays: (essays.data ?? []) as EssayRow[],
    quota: { used: used.count ?? 0, limit: MONTHLY_QUOTA[access.level].redacao },
  };
}

export async function getEssay(id: string) {
  const { supabase } = await getActiveExam();
  const { data } = await supabase
    .from("essays")
    .select("id, theme_id, theme_title, body, minutes, score, max_score, feedback, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const theme = data.theme_id
    ? (await supabase.from("essay_themes").select("id, title, statement, tip").eq("id", data.theme_id).maybeSingle()).data
    : null;
  return { ...data, feedback: data.feedback as EssayFeedback | null, theme: theme as EssayTheme | null };
}
