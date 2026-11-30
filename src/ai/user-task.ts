import "server-only";
/**
 * Chamada de IA feita POR UM ALUNO: confere plano + cota do mês antes de gastar, e registra o uso (ai_usage).
 * Mensagens de bloqueio são amigáveis; nada de conteúdo do aluno vai para log.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { runTask, AiTaskError, type RunTaskOptions } from "./client";
import { getAccess } from "@/lib/data/access";
import { checkQuota, GROUP_LABEL, monthStartISO, TASK_GROUP, type QuotaGroup } from "@/domain/quota";
import { log } from "@/lib/log";

export type UserTaskResult<T> = { ok: true; data: T; quota: { used: number; limit: number } } | { ok: false; message: string; upgrade?: boolean };

async function usedThisMonth(supabase: SupabaseClient, group: QuotaGroup) {
  const tasks = Object.entries(TASK_GROUP)
    .filter(([, g]) => g === group)
    .map(([t]) => t);
  const { count } = await supabase
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .in("task", tasks)
    .eq("ok", true)
    .gte("created_at", monthStartISO());
  return count ?? 0;
}

export async function runUserTask<S extends z.ZodType>(
  supabase: SupabaseClient,
  userId: string,
  opts: Omit<RunTaskOptions<S>, "userId">,
): Promise<UserTaskResult<z.infer<S>>> {
  const group = TASK_GROUP[opts.task];
  if (!group) throw new Error(`Tarefa ${opts.task} sem grupo de cota.`);
  const access = await getAccess(supabase, userId);
  const used = await usedThisMonth(supabase, group);
  const q = checkQuota(access.level, group, used);
  if (!q.allowed) {
    log.info("quota.blocked", { user: userId, group, level: access.level, used, limit: q.limit, reason: q.reason ?? null });
    if (access.level === "leitura") return { ok: false, message: "Seu período grátis acabou. Assine para usar a IA.", upgrade: true };
    if (q.reason === "nao_incluso")
      return { ok: false, message: `A ${GROUP_LABEL[group]} faz parte do IA+ (R$ 9,99 a mais por mês).`, upgrade: true };
    return { ok: false, message: `Você usou as ${q.limit} vezes de ${GROUP_LABEL[group]} deste mês. Renova no dia 1º.` };
  }
  try {
    const r = await runTask({ ...opts, userId });
    return { ok: true, data: r.data, quota: { used: used + 1, limit: q.limit } };
  } catch (e) {
    const code = e instanceof AiTaskError ? e.code : "unknown";
    return {
      ok: false,
      message:
        code === "refusal"
          ? "A IA não conseguiu responder a isso. Tente com outras palavras."
          : "A IA está ocupada agora. Tente de novo em instantes.",
    };
  }
}
