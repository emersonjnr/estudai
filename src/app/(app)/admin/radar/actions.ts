"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { runRadar } from "@/radar/run";
import { cityFromTitle, editalNumber, situationFromDates, slugify } from "@/radar/catalog";
import { todayISO } from "@/domain/study";
import { log } from "@/lib/log";

export type RadarResult = { ok: true; message: string } | { ok: false; message: string };

export async function runRadarNow(): Promise<RadarResult> {
  const { db, userId } = await requireAdmin();
  const r = await runRadar(db);
  log.info("radar.manual_run", { user: userId });
  revalidatePath("/admin/radar");
  return {
    ok: r.errors.length === 0,
    message: `${r.seen} concursos lidos · ${r.newItems} novos · ${r.changed} mudaram · ${r.newDocuments} documentos novos · ${r.notified} avisos${r.errors.length ? ` · ${r.errors.length} erro(s): ${r.errors[0]}` : ""}`,
  };
}

export async function ignoreItem(itemId: string): Promise<RadarResult> {
  if (!z.uuid().safeParse(itemId).success) return { ok: false, message: "Inválido." };
  const { db } = await requireAdmin();
  await db.from("radar_items").update({ status: "ignorado" }).eq("id", itemId);
  revalidatePath("/admin/radar");
  return { ok: true, message: "Ignorado." };
}

/** Liga o item a um concurso que já está no catálogo. Documentos antigos entram sem avisar ninguém. */
export async function linkItem(itemId: string, examId: string): Promise<RadarResult> {
  if (!z.uuid().safeParse(itemId).success || !z.uuid().safeParse(examId).success) return { ok: false, message: "Escolha o concurso." };
  const { db } = await requireAdmin();
  const { data: item } = await db.from("radar_items").select("url").eq("id", itemId).single();
  await db.from("radar_items").update({ exam_id: examId, status: "cadastrado" }).eq("id", itemId);
  await db.from("exam_documents").update({ exam_id: examId, notified_at: new Date().toISOString() }).eq("radar_item_id", itemId).is("exam_id", null);
  if (item?.url) await db.from("exams").update({ official_url: item.url }).eq("id", examId);
  revalidatePath("/admin/radar");
  return { ok: true, message: "Vinculado. Novos documentos deste concurso vão avisar os alunos." };
}

/** Cadastra um concurso novo a partir do radar (professor, Baixada). Fica sem estrutura até alguém montar. */
export async function createExamFromItem(itemId: string): Promise<RadarResult> {
  if (!z.uuid().safeParse(itemId).success) return { ok: false, message: "Inválido." };
  const { db, userId } = await requireAdmin();
  const { data: item } = await db.from("radar_items").select("*").eq("id", itemId).single();
  if (!item) return { ok: false, message: "Item não encontrado." };
  if (!item.teacher_match) return { ok: false, message: "Só concursos de professor entram no catálogo por enquanto (as outras carreiras ainda não abriram)." };

  const city = cityFromTitle(item.title);
  if (!city) return { ok: false, message: "Não reconheci a cidade no título." };
  const orgSlug = `prefeitura-${slugify(city)}`;
  await db.from("organizations").upsert({ slug: orgSlug, name: `Prefeitura de ${city}`, city, region: "baixada_santista" }, { onConflict: "slug", ignoreDuplicates: true });
  const [{ data: org }, { data: board }, { data: pos }] = await Promise.all([
    db.from("organizations").select("id").eq("slug", orgSlug).single(),
    db.from("exam_boards").select("id").eq("slug", "ibam").single(),
    db.from("positions").select("id").eq("slug", "professor-educacao-basica").single(),
  ]);
  const num = editalNumber(item.title);
  const cargos = (item.cargos as string[]).filter((c) => /PROFESSOR|DOCENTE|PEB/i.test(c));
  const { data: exam, error } = await db
    .from("exams")
    .insert({
      slug: `ibam-${item.external_id}`,
      organization_id: org!.id,
      board_id: board!.id,
      position_id: pos!.id,
      edital_number: num,
      title: `${city} ${num ?? ""} – Professores`.replace(/\s+/g, " ").trim(),
      situation: situationFromDates(item.registration_start, item.registration_end, todayISO()),
      registration_start: item.registration_start,
      registration_end: item.registration_end,
      vacancies: item.vacancies,
      official_url: item.url,
      options_count: 4,
      published: true,
      structure_status: "provisoria",
      note: `Cadastrado pelo radar. Cargos de professor: ${cargos.slice(0, 4).join("; ")}${cargos.length > 4 ? "…" : ""}. Estrutura da prova ainda não montada: confira o edital.`,
    })
    .select("id")
    .single();
  if (error || !exam) {
    log.error("radar.create_exam_failed", { user: userId, code: error?.code ?? null });
    return { ok: false, message: error?.code === "23505" ? "Esse concurso já foi cadastrado." : "Não consegui cadastrar." };
  }
  await linkItem(itemId, exam.id);
  log.info("radar.exam_created", { user: userId, item: item.external_id });
  return { ok: true, message: "Concurso cadastrado no catálogo (sem estrutura ainda). Já aparece para os alunos." };
}
