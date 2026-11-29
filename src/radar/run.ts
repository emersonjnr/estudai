/**
 * Radar de editais: roda 1x por dia (Vercel Cron) ou pelo botão do admin.
 *  1. Lê as listas da banca → registra concursos novos e mudanças (datas, situação, cargos).
 *  2. Abre a página só dos concursos da Baixada ou recém-aparecidos → cargos e documentos oficiais.
 *  3. Documento NOVO de um concurso que está no catálogo → avisa quem estuda aquele concurso.
 * Educado com o site: 1 requisição por vez, pausa entre elas, identificação honesta, sem treinar IA.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { decodeIbam, parseIbamDetail, parseIbamList } from "./ibam";
import { parsePciList, type PciItem } from "./pci";
import { documentKind, itemSignature, regionMatch, teacherMatch } from "./classify";
import { log } from "@/lib/log";

const UA = "CadernoDeEstudos-radar/1.0 (detecta editais de concursos; contato no site)";
const PAUSE_MS = 800;
const MAX_DETAILS = 15;

export type Fetcher = (url: string) => Promise<Uint8Array>;
export const httpFetcher: Fetcher = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
  return new Uint8Array(await res.arrayBuffer());
};

export interface RadarReport {
  sources: number;
  seen: number;
  newItems: number;
  changed: number;
  newDocuments: number;
  notified: number;
  errors: string[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runRadar(
  db: SupabaseClient,
  fetcher: Fetcher = httpFetcher,
  pauseMs = PAUSE_MS,
  onlySource?: string,
): Promise<RadarReport> {
  const report: RadarReport = { sources: 0, seen: 0, newItems: 0, changed: 0, newDocuments: 0, notified: 0, errors: [] };
  let q = db.from("radar_sources").select("id, slug, kind, config").eq("active", true);
  if (onlySource) q = q.eq("slug", onlySource);
  const { data: sources } = await q;

  for (const src of sources ?? []) {
    if (src.kind === "pci") {
      report.sources++;
      await runPciSource(db, src, fetcher, pauseMs, report);
      continue;
    }
    if (src.kind !== "ibam") continue;
    report.sources++;
    const cfg = src.config as { base: string; lists: string[] };
    let sourceError: string | null = null;
    try {
      // 1. Listas
      const listed = new Map<string, ReturnType<typeof parseIbamList>[number]>();
      for (const path of cfg.lists) {
        const html = decodeIbam(await fetcher(cfg.base + path));
        for (const it of parseIbamList(html)) listed.set(it.externalId, it);
        await sleep(pauseMs);
      }
      if (listed.size === 0) throw new Error("nenhum concurso lido: o site pode ter mudado de formato");
      report.seen += listed.size;

      const { data: known } = await db.from("radar_items").select("id, external_id, content_hash, exam_id").eq("source_id", src.id);
      const knownMap = new Map((known ?? []).map((k) => [k.external_id, k]));

      // 2. Detalhes: Baixada ou novos (com limite por execução)
      let details = 0;
      for (const it of listed.values()) {
        const prev = knownMap.get(it.externalId);
        const inRegion = regionMatch(it.title);
        let detail = null;
        if ((inRegion || !prev) && details < MAX_DETAILS) {
          details++;
          try {
            detail = parseIbamDetail(decodeIbam(await fetcher(`${cfg.base}/informacoes/${it.externalId}/`)));
          } catch (e) {
            report.errors.push(`${it.externalId}: ${(e as Error).message}`);
          }
          await sleep(pauseMs);
        }
        const row = {
          source_id: src.id,
          external_id: it.externalId,
          url: `${cfg.base}/informacoes/${it.externalId}/`,
          title: it.title,
          category: it.category,
          situation: detail?.situation ?? null,
          registration_start: it.registrationStart,
          registration_end: it.registrationEnd,
          vacancies: it.vacancies,
          cargos: detail?.cargos ?? [],
          region_match: inRegion,
          teacher_match: teacherMatch(detail?.cargos ?? [], it.title),
          last_seen_at: new Date().toISOString(),
        };
        const sig = itemSignature({ ...it, situation: row.situation, cargos: row.cargos });

        let itemId: string;
        const examId: string | null = prev?.exam_id ?? null;
        if (!prev) {
          const { data, error } = await db.from("radar_items").insert({ ...row, content_hash: sig }).select("id").single();
          if (error || !data) throw new Error(`insert item ${it.externalId}: ${error?.message}`);
          itemId = data.id;
          report.newItems++;
          log.info("radar.new_item", { source: src.slug, id: it.externalId, region: inRegion, teacher: row.teacher_match });
        } else {
          itemId = prev.id;
          // Só atualiza campos do detalhe quando o detalhe foi lido nesta rodada.
          const patch: Record<string, unknown> = detail ? { ...row } : { title: row.title, registration_start: row.registration_start, registration_end: row.registration_end, vacancies: row.vacancies, last_seen_at: row.last_seen_at };
          if (detail && prev.content_hash !== sig) {
            patch.content_hash = sig;
            patch.changed_at = new Date().toISOString();
            report.changed++;
          }
          await db.from("radar_items").update(patch).eq("id", itemId);
        }

        // 3. Documentos oficiais
        for (const doc of detail?.documents ?? []) {
          const { data: inserted } = await db
            .from("exam_documents")
            .upsert({ radar_item_id: itemId, exam_id: examId, label: doc.label, kind: documentKind(doc.label), url: doc.url }, { onConflict: "url", ignoreDuplicates: true })
            .select("id, label, exam_id");
          for (const d of inserted ?? []) {
            report.newDocuments++;
            if (d.exam_id) report.notified += await notifyStudents(db, d.exam_id, d.id, d.label, doc.url);
          }
        }
      }
    } catch (e) {
      sourceError = (e as Error).message;
      report.errors.push(`${src.slug}: ${sourceError}`);
      log.error("radar.source_failed", { source: src.slug }, e);
    }
    await db.from("radar_sources").update({ last_run_at: new Date().toISOString(), last_error: sourceError }).eq("id", src.id);
  }
  log.info("radar.done", { seen: report.seen, new: report.newItems, changed: report.changed, docs: report.newDocuments, notified: report.notified, errors: report.errors.length });
  return report;
}

/** Avisa quem estuda o concurso (sem duplicar). Devolve quantos avisos novos. */
export async function notifyStudents(db: SupabaseClient, examId: string, docId: string, label: string, url: string): Promise<number> {
  const { data: students } = await db.from("user_exams").select("user_id").eq("exam_id", examId).eq("active", true);
  const { data: exam } = await db.from("exams").select("title").eq("id", examId).single();
  const rows = [...new Set((students ?? []).map((s) => s.user_id))].map((user_id) => ({
    user_id,
    title: `📄 Novidade no ${exam?.title ?? "seu concurso"}`,
    body: `Saiu um documento oficial: "${label}". Confira se mudou alguma data, regra ou conteúdo.`,
    link: url,
    dedupe_key: `doc:${docId}`,
  }));
  if (!rows.length) return 0;
  const { data } = await db.from("notifications").upsert(rows, { onConflict: "user_id,dedupe_key", ignoreDuplicates: true }).select("id");
  await db.from("exam_documents").update({ notified_at: new Date().toISOString() }).eq("id", docId);
  return data?.length ?? 0;
}

/**
 * PCI Concursos: agregador de todas as bancas. Só a LISTA (sem abrir notícias, sem PDFs — o robots.txt do PCI
 * proíbe PDFs). Guarda os concursos de SP; a classificação Baixada/professor vem do título e dos cargos.
 */
async function runPciSource(
  db: SupabaseClient,
  src: { id: string; slug: string; config: unknown },
  fetcher: Fetcher,
  pauseMs: number,
  report: RadarReport,
) {
  const cfg = src.config as { base: string; lists: string[] };
  let sourceError: string | null = null;
  try {
    const items = new Map<string, PciItem>();
    for (const path of cfg.lists) {
      const bytes = await fetcher(cfg.base + path);
      for (const it of parsePciList(new TextDecoder("utf-8").decode(bytes))) items.set(it.externalId, it);
      await sleep(pauseMs);
    }
    if (items.size === 0) throw new Error("nenhum concurso lido: o site pode ter mudado de formato");
    const sp = [...items.values()].filter((i) => i.uf === "SP");
    report.seen += sp.length;

    const { data: known } = await db.from("radar_items").select("id, external_id, content_hash").eq("source_id", src.id);
    const knownMap = new Map((known ?? []).map((k) => [k.external_id, k]));
    for (const it of sp) {
      const row = {
        source_id: src.id,
        external_id: it.externalId,
        url: it.url,
        title: it.title,
        category: null,
        situation: null,
        registration_start: it.registrationStart,
        registration_end: it.registrationEnd,
        vacancies: it.vacancies,
        cargos: it.cargos,
        region_match: regionMatch(it.title),
        teacher_match: teacherMatch(it.cargos, it.title),
        last_seen_at: new Date().toISOString(),
      };
      const sig = itemSignature({ ...it, situation: null });
      const prev = knownMap.get(it.externalId);
      if (!prev) {
        const { error } = await db.from("radar_items").insert({ ...row, content_hash: sig });
        if (error) throw new Error(`insert item ${it.externalId}: ${error.message}`);
        report.newItems++;
        if (row.region_match) log.info("radar.new_item", { source: src.slug, id: it.externalId, region: true, teacher: row.teacher_match });
      } else if (prev.content_hash !== sig) {
        await db.from("radar_items").update({ ...row, content_hash: sig, changed_at: new Date().toISOString() }).eq("id", prev.id);
        report.changed++;
      } else {
        await db.from("radar_items").update({ last_seen_at: row.last_seen_at }).eq("id", prev.id);
      }
    }
  } catch (e) {
    sourceError = (e as Error).message;
    report.errors.push(`${src.slug}: ${sourceError}`);
    log.error("radar.source_failed", { source: src.slug }, e);
  }
  await db.from("radar_sources").update({ last_run_at: new Date().toISOString(), last_error: sourceError }).eq("id", src.id);
}
