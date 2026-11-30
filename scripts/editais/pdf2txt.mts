/** Extrai o texto de PDFs (sem IA) para <arquivo>.txt. Uso: npx tsx scripts/editais/pdf2txt.mts a.pdf [b.pdf…] */
import { readFile, writeFile } from "node:fs/promises";
import { extractText, getDocumentProxy } from "unpdf";
for (const f of process.argv.slice(2)) {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(f)));
  const { totalPages, text } = await extractText(pdf, { mergePages: true });
  await writeFile(f.replace(/\.pdf$/, ".txt"), String(text));
  console.log(`${f.split("/").pop()}: ${totalPages} páginas, ${String(text).length} caracteres`);
}
