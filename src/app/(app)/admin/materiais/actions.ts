"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { extractText, getDocumentProxy } from "unpdf";
import { requireAdmin } from "@/lib/admin";
import { log } from "@/lib/log";
import { generateAndStore } from "@/ai/question-bank";
import { chunkText, detectKind, detectTitle, suggestTopic, STYLES_BY_KIND, type MaterialKind } from "@/corpus/material";

type R<T = object> = ({ ok: true } & T) | { ok: false; message: string };
const PATH_RE = /^materiais\/[0-9a-f-]{36}\.(pdf|txt|md)$/;

/** 1º passo do envio: link para subir o arquivo direto ao armazenamento privado. */
export async function startMaterialUpload(ext: string): Promise<R<{ path: string; token: string }>> {
  if (!["pdf", "txt", "md"].includes(ext)) return { ok: false, message: "Envie PDF, TXT ou MD." };
  const { db } = await requireAdmin();
  const path = `materiais/${randomUUID()}.${ext}`;
  const { data, error } = await db.storage.from("corpus").createSignedUploadUrl(path);
  if (error || !data) return { ok: false, message: "Não consegui preparar o envio." };
  return { ok: true, path, token: data.token };
}

async function textOf(db: Awaited<ReturnType<typeof requireAdmin>>["db"], path: string): Promise<string> {
  const file = await db.storage.from("corpus").download(path);
  if (file.error) throw new Error("O arquivo não chegou. Envie de novo.");
  const buf = new Uint8Array(await file.data.arrayBuffer());
  if (path.endsWith(".pdf")) {
    if (Buffer.from(buf.subarray(0, 5)).toString("latin1") !== "%PDF-") throw new Error("Isso não parece um PDF.");
    const { text } = await extractText(await getDocumentProxy(buf), { mergePages: true });
    return (text as string).replace(/[ \t]+\n/g, "\n").trim();
  }
  return new TextDecoder("utf-8").decode(buf).trim();
}

export interface Suggestion {
  title: string;
  kind: MaterialKind;
  topicId: string | null;
  chars: number;
  preview: string;
}

async function suggest(db: Awaited<ReturnType<typeof requireAdmin>>["db"], text: string, fileName: string): Promise<Suggestion> {
  const { data: topics } = await db.from("topics").select("id, title");
  return {
    title: detectTitle(text, fileName),
    kind: detectKind(text, fileName),
    topicId: suggestTopic(text, (topics ?? []) as { id: string; title: string }[]),
    chars: text.length,
    preview: text.slice(0, 600),
  };
}

/** 2º passo: lê o texto e sugere título, tipo e assunto (sem IA). */
export async function readMaterial(path: string, fileName: string): Promise<R<{ s: Suggestion }>> {
  if (!PATH_RE.test(path)) return { ok: false, message: "Envio inválido." };
  const { db, userId } = await requireAdmin();
  try {
    const text = await textOf(db, path);
    if (text.replace(/\s/g, "").length < 50)
      return {
        ok: false,
        message:
          "Não achei texto no arquivo (PDF escaneado). Cole o texto abaixo, ou leia com OCR no acervo local do seu PC (npm run acervo:indexar).",
      };
    return { ok: true, s: await suggest(db, text, fileName) };
  } catch (e) {
    log.warn("material.read_failed", { user: userId }, e);
    return { ok: false, message: (e as Error).message || "Não consegui ler o arquivo." };
  }
}

/** Texto colado: só sugere (não guarda ainda). */
export async function suggestFromText(text: string): Promise<R<{ s: Suggestion }>> {
  const t = text.trim();
  if (t.length < 50) return { ok: false, message: "Cole pelo menos um parágrafo." };
  const { db } = await requireAdmin();
  return { ok: true, s: await suggest(db, t, "") };
}

const meta = z.object({
  title: z.string().trim().min(3).max(200),
  kind: z.enum(["lei", "autor", "conteudo", "outro"]),
  topicId: z.uuid().nullable(),
  boardSlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .nullable(),
  sourceUrl: z.union([z.literal(""), z.url().max(500)]).transform((v) => v || null),
});
export type MaterialMeta = z.input<typeof meta>;

/** 3º passo: guarda o material (do arquivo enviado ou do texto colado). */
export async function saveMaterial(m: MaterialMeta, source: { path: string } | { text: string }): Promise<R> {
  const v = meta.safeParse(m);
  if (!v.success) return { ok: false, message: "Confira título, tipo e link da fonte." };
  const { db, userId } = await requireAdmin();
  try {
    let text: string;
    let storagePath: string | null = null;
    if ("path" in source) {
      if (!PATH_RE.test(source.path)) return { ok: false, message: "Envio inválido." };
      text = await textOf(db, source.path);
      storagePath = source.path;
    } else text = source.text.trim();
    if (text.length < 50 || text.length > 400000) return { ok: false, message: "O texto precisa ter entre 50 e 400 mil caracteres." };
    const { error } = await db.from("materials").insert({
      title: v.data.title,
      kind: v.data.kind,
      topic_id: v.data.topicId,
      board_slug: v.data.boardSlug,
      source_url: v.data.sourceUrl,
      storage_path: storagePath,
      text,
      created_by: userId,
    });
    if (error) throw new Error(error.message);
    revalidatePath("/admin/materiais");
    return { ok: true };
  } catch (e) {
    log.warn("material.save_failed", { user: userId }, e);
    return { ok: false, message: "Não consegui guardar o material." };
  }
}

export async function updateMaterial(id: string, patch: { topicId?: string | null; boardSlug?: string | null; validated?: boolean }): Promise<R> {
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.topicId !== undefined) row.topic_id = patch.topicId && z.uuid().safeParse(patch.topicId).success ? patch.topicId : null;
  if (patch.boardSlug !== undefined) row.board_slug = patch.boardSlug && /^[a-z0-9-]+$/.test(patch.boardSlug) ? patch.boardSlug : null;
  if (patch.validated !== undefined) {
    row.status = patch.validated ? "validado" : "rascunho";
    row.validated_by = patch.validated ? userId : null;
    row.validated_at = patch.validated ? new Date().toISOString() : null;
  }
  const { error } = await db.from("materials").update(row).eq("id", id);
  if (error) return { ok: false, message: "Não consegui salvar." };
  revalidatePath("/admin/materiais");
  return { ok: true };
}

export async function deleteMaterial(id: string): Promise<R> {
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Inválido." };
  const { db } = await requireAdmin();
  const { data } = await db.from("materials").select("storage_path").eq("id", id).maybeSingle();
  if (data?.storage_path) await db.storage.from("corpus").remove([data.storage_path as string]);
  const { error } = await db.from("materials").delete().eq("id", id);
  if (error) return { ok: false, message: "Não consegui apagar." };
  revalidatePath("/admin/materiais");
  return { ok: true };
}

/** Gera questões de UM trecho do material. Elas entram "em revisão" (Admin → Revisar questões). */
export async function generateFromMaterial(
  id: string,
  chunk: number,
): Promise<R<{ saved: number; rejected: number; duplicates: number; usd: number }>> {
  if (!z.uuid().safeParse(id).success || !Number.isInteger(chunk) || chunk < 0) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  const { data: m } = await db.from("materials").select("text, kind, board_slug, topics(slug)").eq("id", id).maybeSingle();
  if (!m) return { ok: false, message: "Material não encontrado." };
  const topicSlug = (m.topics as unknown as { slug: string } | null)?.slug;
  if (!topicSlug || !m.board_slug) return { ok: false, message: "Escolha o assunto e a banca do material antes de gerar." };
  const parts = chunkText(m.text as string);
  if (chunk >= parts.length) return { ok: false, message: "Trecho inválido." };
  try {
    const r = await generateAndStore(db, {
      boardSlug: m.board_slug as string,
      topicSlug,
      reference: parts[chunk],
      styles: STYLES_BY_KIND[m.kind as MaterialKind],
    });
    log.info("material.generated", { user: userId, saved: r.saved, rejected: r.rejected });
    revalidatePath("/admin/questoes");
    return { ok: true, saved: r.saved, rejected: r.rejected, duplicates: r.duplicates, usd: r.costUsd };
  } catch (e) {
    log.warn("material.generate_failed", { user: userId }, e);
    const msg = (e as Error).message ?? "";
    return {
      ok: false,
      message: /429|rate limit/i.test(msg)
        ? "A cota grátis da IA acabou por hoje (ou por este minuto). Tente mais tarde."
        : /413|too large/i.test(msg)
          ? "Esse trecho é grande demais para a IA grátis."
          : "A geração falhou. Tente de novo.",
    };
  }
}
