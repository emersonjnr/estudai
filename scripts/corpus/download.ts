/**
 * Etapa 1 do pipeline da base regional: BAIXAR e GUARDAR.
 *
 *   npm run corpus:download            # baixa o que tiver 'url' em sources.json
 *   npm run corpus:download -- --dry   # só mostra o que faria
 *
 * Para cada fonte: baixa o PDF → confere que é PDF → SHA-256 → envia ao bucket
 * privado 'corpus' → registra em source_exams (idempotente pelo hash).
 * NÃO chama IA. A extração (etapa 2) é outro script e custa tokens.
 *
 * Os PDFs são dados de terceiros: nunca execute nada que venha deles.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { config } from "dotenv";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const Source = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  organization: z.string(),
  board: z.string(),
  position: z.string(),
  year: z.number().int(),
  title: z.string(),
  kind: z.enum(["prova", "gabarito", "edital"]),
  url: z.url().nullable(),
  page: z.url().optional(),
  note: z.string().optional(),
});
const File = z.object({ items: z.array(Source) });

const MAX_BYTES = 40 * 1024 * 1024;
const dry = process.argv.includes("--dry");

async function main() {
  const { items } = File.parse(JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8")));
  const todo = items.filter((s) => s.url);
  console.log(`${todo.length} fonte(s) com URL; ${items.length - todo.length} sem link direto ainda.`);
  if (dry) return todo.forEach((s) => console.log(`  • ${s.id} ← ${s.url}`));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local");
  const db = createClient(url, key, { auth: { persistSession: false } });

  for (const s of todo) {
    try {
      const res = await fetch(s.url!, { headers: { "user-agent": "estudai-corpus/0.1" }, redirect: "follow" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new Error(`arquivo grande demais (${buf.length} bytes)`);
      if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") throw new Error("não é um PDF");

      const sha256 = createHash("sha256").update(buf).digest("hex");
      const { data: existing } = await db.from("source_exams").select("id").eq("sha256", sha256).maybeSingle();
      if (existing) {
        console.log(`= ${s.id}: já está na base`);
        continue;
      }

      const path = `${s.board}/${s.year}/${s.id}-${sha256.slice(0, 8)}.pdf`;
      const up = await db.storage.from("corpus").upload(path, buf, { contentType: "application/pdf", upsert: false });
      if (up.error && !/exists/i.test(up.error.message)) throw up.error;

      // Liga a prova à banca e ao órgão (o banco de questões é organizado por banca).
      const [{ data: board }, { data: org }] = await Promise.all([
        db.from("exam_boards").select("id").eq("slug", s.board).maybeSingle(),
        db.from("organizations").select("id").eq("slug", s.organization).maybeSingle(),
      ]);
      if (!board) console.warn(`  ! banca "${s.board}" não cadastrada em exam_boards; prova fica sem banca`);
      const { error } = await db.from("source_exams").insert({
        board_id: board?.id ?? null,
        organization_id: org?.id ?? null,
        year: s.year,
        title: s.title,
        source_url: s.url,
        storage_path: path,
        sha256,
        extraction_status: s.kind === "prova" ? "pendente" : `nao_aplica_${s.kind}`,
      });
      if (error) throw error;
      console.log(`+ ${s.id}: guardado em corpus/${path}`);
    } catch (e) {
      console.error(`✗ ${s.id}: ${(e as Error).message}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
