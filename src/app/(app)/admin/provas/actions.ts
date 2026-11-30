"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { createUploadSlot, processNextChunk, registerUpload } from "@/corpus/ingest";
import { log } from "@/lib/log";

const meta = z.object({
  boardSlug: z.string().regex(/^[a-z0-9-]+$/),
  orgLabel: z.string().trim().min(2).max(120),
  year: z.coerce.number().int().min(1990).max(2100),
  title: z.string().trim().min(3).max(200),
  kind: z.enum(["prova", "edital", "gabarito"]),
});
export type UploadMetaInput = z.input<typeof meta>;
type R<T> = ({ ok: true } & T) | { ok: false; message: string };

export async function startUpload(m: UploadMetaInput): Promise<R<{ path: string; token: string }>> {
  const v = meta.safeParse(m);
  if (!v.success) return { ok: false, message: "Preencha banca, órgão/cidade, ano, título e tipo." };
  const { db } = await requireAdmin();
  try {
    return { ok: true, ...(await createUploadSlot(db, v.data.boardSlug, v.data.year)) };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

export async function finishUpload(path: string, m: UploadMetaInput): Promise<R<{ id: string; status: string; chunks: number; pages: number; scanned: boolean }>> {
  const v = meta.safeParse(m);
  if (!v.success || !/^upload\/[a-z0-9-]+\/\d{4}\/[0-9a-f-]{36}\.pdf$/.test(path)) return { ok: false, message: "Envio inválido." };
  const { db, userId } = await requireAdmin();
  try {
    const r = await registerUpload(db, userId, path, v.data);
    revalidatePath("/admin/provas");
    return { ok: true, ...r };
  } catch (e) {
    log.warn("corpus.upload_failed", { user: userId }, e);
    return { ok: false, message: (e as Error).message };
  }
}

/** Um pedaço por chamada (cabe no tempo de uma função da Vercel); a tela chama de novo até terminar. */
export async function extractStep(sourceExamId: string): Promise<R<{ done: boolean; saved: number; chunksDone: number; chunksTotal: number }>> {
  if (!z.uuid().safeParse(sourceExamId).success) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  try {
    const r = await processNextChunk(db, sourceExamId);
    if (r.done) revalidatePath("/admin/provas");
    return { ok: true, ...r };
  } catch (e) {
    log.warn("corpus.extract_step_failed", { user: userId }, e);
    return { ok: false, message: "Esse pedaço falhou (pode ser o limite por minuto da IA grátis). Tente continuar daqui a 1 minuto." };
  }
}
