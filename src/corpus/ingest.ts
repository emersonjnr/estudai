/**
 * Provas e editais que o ADMIN sobe (uso interno: estilo da banca, incidência, estrutura de editais).
 * O aluno nunca vê a prova original. Fluxo:
 *   1. o navegador do admin envia o PDF direto ao bucket privado "corpus" (link temporário);
 *   2. registerUpload: confere que é PDF, evita duplicado (SHA-256), tira o TEXTO sem IA (unpdf) e divide em pedaços;
 *   3. processNextChunk: organiza 1 pedaço por vez em questões (modelo barato) → source_questions.
 */
import { createHash, randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { extractText, getDocumentProxy } from "unpdf";
import { chunkExamText, looksScanned } from "./chunk";
import { runTask } from "@/ai/client";
import * as estruturar from "@/ai/prompts/estruturar-prova";
import { log } from "@/lib/log";

export const MAX_PDF_BYTES = 30 * 1024 * 1024;

export interface UploadMeta {
  boardSlug: string;
  orgLabel: string;
  year: number;
  title: string;
  kind: "prova" | "edital" | "gabarito";
}

/** Caminho e link temporário para o navegador enviar o PDF direto ao armazenamento privado. */
export async function createUploadSlot(db: SupabaseClient, boardSlug: string, year: number) {
  const path = `upload/${boardSlug}/${year}/${randomUUID()}.pdf`;
  const { data, error } = await db.storage.from("corpus").createSignedUploadUrl(path);
  if (error || !data) throw new Error(`não consegui criar o link de envio: ${error?.message}`);
  return { path, token: data.token };
}

/**
 * `textOverride`: texto já extraído fora daqui (ex.: OCR do acervo local para PDF escaneado).
 * `sourceUrl`: de onde veio o arquivo (padrão: upload do admin).
 */
export async function registerUpload(
  db: SupabaseClient,
  userId: string,
  path: string,
  meta: UploadMeta,
  opts: { textOverride?: string; sourceUrl?: string } = {},
) {
  const file = await db.storage.from("corpus").download(path);
  if (file.error) throw new Error("O arquivo não chegou ao armazenamento. Envie de novo.");
  const buf = new Uint8Array(await file.data.arrayBuffer());
  if (buf.length > MAX_PDF_BYTES || Buffer.from(buf.subarray(0, 5)).toString("latin1") !== "%PDF-") {
    await db.storage.from("corpus").remove([path]);
    throw new Error("Esse arquivo não é um PDF válido (ou passa de 30 MB).");
  }
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const { data: dup } = await db.from("source_exams").select("id, title").eq("sha256", sha256).maybeSingle();
  if (dup) {
    await db.storage.from("corpus").remove([path]);
    throw new Error(`Esse PDF já foi enviado antes ("${dup.title}").`);
  }

  // Texto sem IA.
  const pdf = await getDocumentProxy(buf);
  const { totalPages, text } = await extractText(pdf, { mergePages: true });
  const plain = opts.textOverride && opts.textOverride.trim().length > String(text).trim().length ? opts.textOverride : String(text);
  const scanned = looksScanned(plain, totalPages);
  const chunks = meta.kind === "prova" && !scanned ? chunkExamText(plain) : [];
  const textPath = path.replace(/\.pdf$/, ".txt");
  await db.storage.from("corpus").upload(textPath, new Blob([plain], { type: "text/plain;charset=utf-8" }), { upsert: true });

  const { data: board } = await db.from("exam_boards").select("id").eq("slug", meta.boardSlug).maybeSingle();
  const { data: row, error } = await db
    .from("source_exams")
    .insert({
      board_id: board?.id ?? null,
      org_label: meta.orgLabel,
      year: meta.year,
      title: meta.title,
      kind: meta.kind,
      source_url: opts.sourceUrl ?? "upload do admin",
      storage_path: path,
      text_path: textPath,
      text_chars: plain.length,
      sha256,
      uploaded_by: userId,
      chunks_total: chunks.length,
      chunks_done: 0,
      extraction_status: meta.kind !== "prova" ? `nao_aplica_${meta.kind}` : scanned ? "escaneado" : "pendente",
    })
    .select("id, extraction_status, chunks_total")
    .single();
  if (error || !row) throw new Error(`não consegui registrar: ${error?.message}`);
  log.info("corpus.uploaded", { user: userId, kind: meta.kind, pages: totalPages, chars: plain.length, scanned });
  return { id: row.id as string, status: row.extraction_status as string, chunks: row.chunks_total as number, pages: totalPages, scanned };
}

/** Organiza o próximo pedaço da prova. Devolve o progresso. Chamar de novo até done=true. */
export async function processNextChunk(db: SupabaseClient, sourceExamId: string) {
  const { data: ex } = await db
    .from("source_exams")
    .select("id, text_path, chunks_total, chunks_done, extraction_status")
    .eq("id", sourceExamId)
    .single();
  if (!ex) throw new Error("Prova não encontrada.");
  if (ex.extraction_status !== "pendente" || ex.chunks_done >= ex.chunks_total)
    return { done: true, saved: 0, chunksDone: ex.chunks_done, chunksTotal: ex.chunks_total };

  const txt = await db.storage.from("corpus").download(ex.text_path);
  if (txt.error) throw new Error("Texto da prova não encontrado.");
  const chunks = chunkExamText(await txt.data.text());
  const chunk = chunks[ex.chunks_done];
  let saved = 0;
  if (chunk) {
    const r = await runTask({
      task: "estruturar_prova_texto",
      promptVersion: estruturar.VERSION,
      system: estruturar.system,
      input: estruturar.buildInput(chunk),
      schema: estruturar.schema,
    });
    const rows = r.data.questoes
      .filter((q) => q.enunciado.trim() && q.alternativas.length >= 2)
      .map((q) => ({
        source_exam_id: ex.id,
        number: q.numero,
        part_name: q.disciplina,
        stem: q.texto_base ? `${q.texto_base}\n\n${q.enunciado}` : q.enunciado,
        options: q.alternativas,
        question_style: q.estilo,
        extraction_confidence: 0.8,
        review_status: "rascunho",
      }));
    if (rows.length) {
      const ins = await db.from("source_questions").upsert(rows, { onConflict: "source_exam_id,number", ignoreDuplicates: true }).select("id");
      saved = ins.data?.length ?? 0;
    }
  }
  const chunksDone = ex.chunks_done + 1;
  const done = chunksDone >= ex.chunks_total;
  await db
    .from("source_exams")
    .update({ chunks_done: chunksDone, extraction_status: done ? "extraida" : "pendente" })
    .eq("id", ex.id);
  return { done, saved, chunksDone, chunksTotal: ex.chunks_total };
}

/** Para provas que já estavam no armazenamento (baixadas pelo robô): extrai o texto e prepara os pedaços. */
export async function prepareExisting(db: SupabaseClient, sourceExamId: string) {
  const { data: ex } = await db.from("source_exams").select("id, storage_path, text_path, extraction_status").eq("id", sourceExamId).single();
  if (!ex?.storage_path) throw new Error("sem arquivo");
  if (ex.text_path) return { skipped: true };
  const file = await db.storage.from("corpus").download(ex.storage_path);
  if (file.error) throw new Error(file.error.message);
  const pdf = await getDocumentProxy(new Uint8Array(await file.data.arrayBuffer()));
  const { totalPages, text } = await extractText(pdf, { mergePages: true });
  const plain = String(text);
  const scanned = looksScanned(plain, totalPages);
  const chunks = scanned ? [] : chunkExamText(plain);
  const textPath = ex.storage_path.replace(/\.pdf$/, ".txt");
  await db.storage.from("corpus").upload(textPath, new Blob([plain], { type: "text/plain;charset=utf-8" }), { upsert: true });
  await db
    .from("source_exams")
    .update({
      text_path: textPath,
      text_chars: plain.length,
      chunks_total: chunks.length,
      chunks_done: 0,
      extraction_status: scanned ? "escaneado" : "pendente",
    })
    .eq("id", ex.id);
  return { skipped: false, pages: totalPages, chars: plain.length, chunks: chunks.length, scanned };
}
