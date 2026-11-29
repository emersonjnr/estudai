"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { answerItem, finishMock, MockError, startMock } from "@/lib/data/mock";
import { log } from "@/lib/log";

export type MockResult = { ok: true } | { ok: false; message: string };

export async function startMockAction(): Promise<MockResult> {
  const { supabase, userId } = await requireUser();
  let id: string;
  try {
    id = await startMock(supabase, userId);
  } catch (e) {
    if (e instanceof MockError) return { ok: false, message: e.message };
    log.error("mock.start_failed", { user: userId }, e);
    return { ok: false, message: "Não consegui montar o simulado agora. Tente de novo em instantes." };
  }
  redirect(`/simulado/${id}`);
}

export async function answerAction(mockId: string, position: number, chosen: number | null): Promise<MockResult> {
  const v = z.object({ mockId: z.uuid(), position: z.number().int().min(1), chosen: z.number().int().min(0).max(4).nullable() }).safeParse({ mockId, position, chosen });
  if (!v.success) return { ok: false, message: "Resposta inválida." };
  const { userId } = await requireUser();
  try {
    await answerItem(userId, mockId, position, chosen);
    return { ok: true };
  } catch (e) {
    if (e instanceof MockError) return { ok: false, message: e.message };
    log.error("mock.answer_failed", { user: userId }, e);
    return { ok: false, message: "Não consegui salvar esta resposta. Confira a internet." };
  }
}

export async function finishAction(mockId: string): Promise<MockResult> {
  if (!z.uuid().safeParse(mockId).success) return { ok: false, message: "Simulado não encontrado." };
  const { userId } = await requireUser();
  try {
    await finishMock(userId, mockId);
  } catch (e) {
    log.error("mock.finish_failed", { user: userId }, e);
    return { ok: false, message: "Não consegui entregar agora. Tente de novo." };
  }
  redirect(`/simulado/${mockId}`);
}
