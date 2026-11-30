"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { createUploadSlot, processNextChunk, registerUpload } from "@/corpus/ingest";
import { log } from "@/lib/log";
import { extractText, getDocumentProxy } from "unpdf";
import { detectMeta, type DetectedMeta } from "@/corpus/detect-meta";

const meta = z.object({
  boardSlug: z.string().regex(/^[a-z0-9-]+$/),
  orgLabel: z.string().trim().min(2).max(120),
  year: z.coerce.number().int().min(1990).max(2100),
  title: z.string().trim().min(3).max(200),
  kind: z.enum(["prova", "edital", "gabarito"]),
});
export type UploadMetaInput = z.input<typeof meta>;
type R<T> = ({ ok: true } & T) | { ok: false; message: string };

/** 1º passo: link de envio. Banca e ano ainda não se sabe: vão para "a-definir" e são detectados depois. */
export async function startUpload(): Promise<R<{ path: string; token: string }>> {
  const { db } = await requireAdmin();
  try {
    return { ok: true, ...(await createUploadSlot(db, "a-definir", new Date().getFullYear())) };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

/** 2º passo: lê o texto das primeiras páginas e sugere tipo, banca, órgão, ano e título (sem IA). */
export async function detectUpload(path: string): Promise<R<{ meta: DetectedMeta; pages: number; scanned: boolean }>> {
  if (!/^upload\/[a-z0-9-]+\/\d{4}\/[0-9a-f-]{36}\.pdf$/.test(path)) return { ok: false, message: "Envio inválido." };
  const { db, userId } = await requireAdmin();
  try {
    const file = await db.storage.from("corpus").download(path);
    if (file.error) return { ok: false, message: "O arquivo não chegou. Envie de novo." };
    const buf = new Uint8Array(await file.data.arrayBuffer());
    if (Buffer.from(buf.subarray(0, 5)).toString("latin1") !== "%PDF-") return { ok: false, message: "Isso não parece um PDF." };
    const pdf = await getDocumentProxy(buf);
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    // Banca: o PDF inteiro (às vezes só aparece no rodapé). Órgão, ano e tipo: as primeiras páginas (os detectores cortam).
    const first = (text as string[]).join("\n");
    const { data: boards } = await db.from("exam_boards").select("slug");
    const meta = detectMeta(
      first,
      (boards ?? []).map((b) => b.slug as string).filter((s) => s !== "a-definir"),
    );
    return { ok: true, meta, pages: totalPages, scanned: first.replace(/\s/g, "").length < 200 };
  } catch (e) {
    log.warn("corpus.detect_failed", { user: userId }, e);
    return { ok: false, message: "Não consegui ler o PDF. Preencha os dados à mão." };
  }
}

export async function finishUpload(
  path: string,
  m: UploadMetaInput,
): Promise<R<{ id: string; status: string; chunks: number; pages: number; scanned: boolean }>> {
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
