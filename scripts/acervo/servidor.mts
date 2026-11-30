/**
 * Busca no acervo local de PDFs: abre http://localhost:4321 (só neste computador).
 * Procura no texto de todos os PDFs indexados (com filtros) e envia ao app só o que você escolher.
 *   npm run acervo
 * Antes, indexe: npx tsx scripts/acervo/indexar.mts "E:\insumos\downloads"
 */
import { config } from "dotenv";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { ACERVO_DIR, boardSlugOf, limparMarca, searchText, type AcervoItem } from "./lib.mjs";

config({ path: ".env.local", quiet: true });
const PORT = Number(process.env.ACERVO_PORT ?? 4321);
const INDEX = join(ACERVO_DIR, "indice.json");
let items: AcervoItem[] = JSON.parse(await readFile(INDEX, "utf8").catch(() => "[]"));
const texts = new Map<string, string>();
async function textOf(id: string) {
  if (!texts.has(id)) texts.set(id, limparMarca(await readFile(join(ACERVO_DIR, "textos", `${id}.txt`), "utf8").catch(() => "")));
  return texts.get(id)!;
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

/** Envia UM PDF do acervo para o app (armazenamento privado + registro, com o texto do OCR). */
async function send(it: AcervoItem) {
  const { registerUpload } = await import("../../src/corpus/ingest");
  const slug = it.banca ? boardSlugOf(it.banca) : "a-definir";
  const { data: board } = await db.from("exam_boards").select("id").eq("slug", slug).maybeSingle();
  if (!board) await db.from("exam_boards").insert({ slug, name: it.banca ?? "A definir" });
  const year = it.ano ?? new Date().getFullYear();
  const path = `upload/${slug}/${year}/${randomUUID()}.pdf`;
  const up = await db.storage.from("corpus").upload(path, await readFile(it.file), { contentType: "application/pdf" });
  if (up.error) throw new Error(`armazenamento: ${up.error.message}`);
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase());
  const { data: users } = await db.auth.admin.listUsers({ perPage: 200 });
  const owner = users?.users.find((u) => admins.includes(u.email?.toLowerCase() ?? ""));
  if (!owner) throw new Error("Nenhum usuário admin encontrado (ADMIN_EMAILS).");
  const kindLabel = { prova: "prova", edital: "edital", gabarito: "gabarito" }[it.kind];
  const title = [it.orgao, it.ano, it.cargo].filter(Boolean).join(" – ") + ` (${kindLabel})`;
  const r = await registerUpload(
    db,
    owner.id,
    path,
    { boardSlug: slug, orgLabel: it.orgao ?? "?", year, title: title.slice(0, 200), kind: it.kind },
    { textOverride: await textOf(it.id), sourceUrl: `acervo local: ${it.name}` },
  );
  return r.id;
}

const html = (await readFile(new URL("./pagina.html", import.meta.url), "utf8")).toString();

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
    const json = (code: number, body: unknown) => {
      res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(body));
    };
    if (url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(html);
    }
    if (url.pathname === "/api/itens") {
      items = JSON.parse(await readFile(INDEX, "utf8").catch(() => "[]"));
      return json(
        200,
        items.map((i) => ({ ...i, file: undefined })),
      );
    }
    if (url.pathname === "/api/busca") {
      const q = url.searchParams.get("q") ?? "";
      const f = (k: string) => url.searchParams.get(k) || null;
      const pool = items.filter(
        (i) =>
          (!f("banca") || i.banca === f("banca")) &&
          (!f("tipo") || i.kind === f("tipo")) &&
          (!f("ano") || String(i.ano) === f("ano")) &&
          (!f("cargo") || (i.cargo ?? "").toLowerCase().includes(f("cargo")!.toLowerCase())),
      );
      const out = [];
      for (const i of pool) {
        if (!q.trim()) {
          out.push({ ...i, file: undefined, hits: 0, snippet: "" });
          continue;
        }
        const s = searchText(await textOf(i.id), q);
        if (s.hits) out.push({ ...i, file: undefined, ...s });
      }
      out.sort((a, b) => b.hits - a.hits || (b.ano ?? 0) - (a.ano ?? 0));
      return json(200, { total: out.length, itens: out.slice(0, 200) });
    }
    const m = /^\/(pdf|texto)\/([0-9a-f]{64})$/.exec(url.pathname);
    if (m) {
      const it = items.find((i) => i.id === m[2]);
      if (!it) return json(404, { erro: "não encontrado" });
      if (m[1] === "pdf") {
        res.writeHead(200, { "content-type": "application/pdf" });
        return res.end(await readFile(it.file));
      }
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
      return res.end(await textOf(it.id));
    }
    const e = /^\/api\/enviar\/([0-9a-f]{64})$/.exec(url.pathname);
    if (e && req.method === "POST") {
      const it = items.find((i) => i.id === e[1]);
      if (!it) return json(404, { erro: "não encontrado" });
      if (it.sentId) return json(200, { ok: true, id: it.sentId, ja: true });
      try {
        it.sentId = await send(it);
      } catch (err) {
        const msg = (err as Error).message;
        if (!/já foi enviado/i.test(msg)) return json(400, { erro: msg });
        it.sentId = "já estava no app";
      }
      await writeFile(INDEX, JSON.stringify(items, null, 1), "utf8");
      return json(200, { ok: true, id: it.sentId });
    }
    json(404, { erro: "não encontrado" });
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end(String((err as Error).message));
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Acervo local: http://localhost:${PORT}  (${items.length} PDFs)  — Ctrl+C para fechar`));
