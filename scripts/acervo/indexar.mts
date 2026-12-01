/**
 * Indexa uma pasta de PDFs no acervo local (acervo-local/): texto de cada PDF (OCR grátis nas páginas
 * escaneadas) + dados do nome do arquivo (cargo, ano, banca, órgão, tipo). Nada vai para a nuvem.
 *
 *   npx tsx scripts/acervo/indexar.mts "E:\insumos\downloads"        (padrão: essa pasta)
 *   npx tsx scripts/acervo/indexar.mts <pasta> --sem-ocr              (rápido: pula as páginas escaneadas)
 *
 * Pode rodar de novo: só processa arquivos novos ou alterados.
 */
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ACERVO_DIR, TEXT_VERSION, closeOcr, limparMarca, metaFor, parseFileName, readPdf, type AcervoItem } from "./lib.mjs";

const args = process.argv.slice(2);
const root = args.find((a) => !a.startsWith("--")) ?? "E:/insumos/downloads";
const noOcr = args.includes("--sem-ocr");
const INDEX = join(ACERVO_DIR, "indice.json");

async function* walk(dir: string): AsyncGenerator<string> {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.pdf$/i.test(e.name)) yield p;
  }
}

await mkdir(join(ACERVO_DIR, "textos"), { recursive: true });
const index: AcervoItem[] = JSON.parse(await readFile(INDEX, "utf8").catch(() => "[]"));
const byFile = new Map(index.map((i) => [i.file, i]));
const known = ["ibam", "fgv", "vunesp", "cesgranrio", "nosso-rumo", "fcc", "cebraspe", "instituto-mais", "ibfc", "caipimes"];

const files: string[] = [];
for await (const f of walk(root)) files.push(f);
console.log(`${files.length} PDFs em ${root}${noOcr ? " (sem OCR)" : ""}`);

let done = 0;
let skipped = 0;
let failed = 0;
let ocrTotal = 0;
const t0 = Date.now();
for (const [n, file] of files.entries()) {
  const st = await stat(file);
  const prev = byFile.get(file);
  // Já indexado e não mudou (e, se antes foi sem OCR, agora também sem OCR).
  if (prev && prev.mtime === st.mtimeMs && prev.bytes === st.size && (noOcr || prev.ocr)) {
    // Padrão de nome que o parser passou a entender depois: atualiza cargo/ano/órgão sem reler o PDF.
    const f = parseFileName(prev.name);
    if (f && (prev.cargo !== f.cargo || prev.ano !== f.ano)) byFile.set(file, { ...prev, ...f, kind: f.kind ?? prev.kind });
    if (prev.v === TEXT_VERSION) {
      skipped++;
      continue;
    }
    // Texto de uma versão antiga da limpeza: limpa o cache; se sobrar pouco texto (página escaneada que o OCR pulou), lê de novo.
    const path = join(ACERVO_DIR, "textos", `${prev.id}.txt`);
    const clean = limparMarca(await readFile(path, "utf8").catch(() => ""));
    const letters = clean.replace(/[^\p{L}]/gu, "").length;
    if (letters >= 300 * Math.max(1, prev.pages)) {
      await writeFile(path, clean, "utf8");
      byFile.set(file, { ...byFile.get(file)!, v: TEXT_VERSION, chars: clean.length });
      skipped++;
      continue;
    }
  }
  const name = file.split(/[\\/]/).pop()!;
  try {
    const r = await readPdf(file, {
      ocr: !noOcr,
      onPage: (p, total) => process.stdout.write(`\r  OCR ${name.slice(0, 50)} pág. ${p}/${total}   `),
    });
    const m = metaFor(name, r.text, known);
    const item: AcervoItem = {
      v: TEXT_VERSION,
      id: r.id,
      file,
      name,
      bytes: r.bytes,
      mtime: st.mtimeMs,
      pages: r.pages,
      ocrPages: r.ocrPages,
      ocr: !noOcr,
      chars: r.text.length,
      ...m,
      sentId: prev?.sentId,
    };
    await writeFile(join(ACERVO_DIR, "textos", `${r.id}.txt`), r.text, "utf8");
    byFile.set(file, item);
    done++;
    ocrTotal += r.ocrPages;
    process.stdout.write(
      `\r[${n + 1}/${files.length}] ${item.kind.padEnd(8)} ${String(item.ano ?? "?").padEnd(4)} ${(item.banca ?? "?").padEnd(14)} ${name.slice(0, 60)}${r.ocrPages ? ` (OCR ${r.ocrPages} pág.)` : ""}\n`,
    );
  } catch (e) {
    failed++;
    console.log(`\n✗ ${name}: ${(e as Error).message.slice(0, 120)}`);
  }
  // Salva a cada 10 para não perder o progresso se fechar no meio.
  if (done % 10 === 0) await writeFile(INDEX, JSON.stringify([...byFile.values()], null, 1), "utf8");
}
await writeFile(INDEX, JSON.stringify([...byFile.values()], null, 1), "utf8");
await closeOcr();
console.log(
  `\nPronto em ${Math.round((Date.now() - t0) / 1000)}s: ${done} lidos, ${skipped} já estavam, ${failed} com erro, ${ocrTotal} páginas com OCR. Acervo: ${byFile.size} PDFs.`,
);
console.log("Para buscar: npm run acervo   (abre http://localhost:4321)");
