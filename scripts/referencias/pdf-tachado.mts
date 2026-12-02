/**
 * Extrai o texto de um PDF de lei consolidada SEPARANDO o que está riscado (texto revogado ou com redação antiga, que nos
 * PDFs da Prefeitura de Santos aparece tachado: uma linha desenhada sobre as letras). A extração comum perde o risco e
 * mistura texto vigente com revogado.
 *
 *   npx tsx scripts/referencias/pdf-tachado.mts lei.pdf      # escreve lei.vigente.txt e lei.tachado.txt (para conferir)
 */
import { readFile, writeFile } from "node:fs/promises";
import { getDocumentProxy } from "unpdf";

const f = process.argv[2];
const pdf = await getDocumentProxy(new Uint8Array(await readFile(f)));
// Códigos de operação do pdf.js (estáveis): constructPath, rectangle, moveTo, lineTo, save/restore/transform.
const OPS = (await import("unpdf/pdfjs")).OPS as Record<string, number>;

type Seg = { x1: number; x2: number; y: number };
const vig: string[] = [];
const tach: string[] = [];
let struckChars = 0;
let allChars = 0;

const mul = (m: number[], n: number[]) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m: number[], x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

for (let p = 1; p <= pdf.numPages; p++) {
  const page = await pdf.getPage(p);
  const ops = await page.getOperatorList();
  const segs: Seg[] = [];
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack: number[][] = [];
  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i];
    const a = ops.argsArray[i];
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() ?? [1, 0, 0, 1, 0, 0];
    else if (fn === OPS.transform) ctm = mul(ctm, a as number[]);
    else if (fn === OPS.constructPath) {
      // pdf.js ≥4: args = [subOps, coords, minMax] ; versões novas: [op, [path], minMax]. Usamos a caixa (minMax).
      const mm = (a as unknown[])[2] as number[] | Float32Array | null;
      if (!mm || mm.length < 4) continue;
      const [x0, y0] = apply(ctm, mm[0], mm[1]);
      const [x1, y1] = apply(ctm, mm[2], mm[3]);
      const h = Math.abs(y1 - y0);
      const w = Math.abs(x1 - x0);
      if (h <= 2.5 && w >= 3) segs.push({ x1: Math.min(x0, x1), x2: Math.max(x0, x1), y: (y0 + y1) / 2 });
    }
  }
  const tc = await page.getTextContent();
  const lines = new Map<number, { x: number; s: string; struck: boolean }[]>();
  for (const it of tc.items as { str: string; transform: number[]; width: number; height: number; hasEOL?: boolean }[]) {
    if (!it.str) continue;
    const [, , , d, x, y] = it.transform;
    const size = Math.abs(d) || it.height || 10;
    const w = it.width || it.str.length * size * 0.5;
    // Tachado: segmento horizontal entre 15% e 60% da altura da letra, cobrindo a maior parte do trecho.
    const hit = segs.filter((s) => s.y > y + size * 0.12 && s.y < y + size * 0.65 && s.x1 < x + w && s.x2 > x);
    const covered = hit.reduce((acc, s) => acc + Math.max(0, Math.min(s.x2, x + w) - Math.max(s.x1, x)), 0);
    const struck = it.str.trim().length > 0 && covered >= w * 0.6;
    const key = Math.round(y);
    lines.set(key, [...(lines.get(key) ?? []), { x, s: it.str, struck }]);
    allChars += it.str.length;
    if (struck) struckChars += it.str.length;
  }
  for (const key of [...lines.keys()].sort((a, b) => b - a)) {
    const parts = lines.get(key)!.sort((a, b) => a.x - b.x);
    const live = parts
      .filter((x) => !x.struck)
      .map((x) => x.s)
      .join("")
      .trim();
    const dead = parts
      .filter((x) => x.struck)
      .map((x) => x.s)
      .join("")
      .trim();
    if (live && !/^Formalizado por PLM \d+$/.test(live)) vig.push(live);
    if (dead) tach.push(`[p${p}] ${dead}`);
  }
}
// Sobras de linhas meio riscadas: notas "(Revogado…)" soltas e pedaços (começam em minúscula) que terminam na nota.
// Dispositivo (artigo, §, inciso, alínea) marcado "(Revogado…)" e não riscado: sai inteiro, voltando até o seu início.
const UNIT = /^(Art\. ?\d|§|Parágrafo único|[IVXLC]+ ?[-–]|[a-z]\) )/;
const clean: string[] = [];
for (const l of vig) {
  if (/^(pela )?(Lei )?Complementar n[ºo°.]*\s*[\d./]*\)?$|^\d{1,4}\/\d{4}\)$/i.test(l)) continue;
  if (/\(revogad/i.test(l)) {
    if (!UNIT.test(l)) {
      // Volta pelas linhas do mesmo dispositivo (no máximo 8); para em título (CAPÍTULO, Seção…) sem apagar nada.
      const HEAD = /^(T[ÍI]TULO|CAP[ÍI]TULO|Se[çc][ãa]o|Subse[çc][ãa]o|[A-ZÀ-Ú ]{6,}$)/;
      let k = clean.length - 1;
      while (k >= 0 && clean.length - k <= 8 && !UNIT.test(clean[k]) && !HEAD.test(clean[k])) k--;
      if (k >= 0 && UNIT.test(clean[k])) clean.length = k;
    }
    continue;
  }
  clean.push(l);
}
await writeFile(f.replace(/\.pdf$/, ".vigente.txt"), clean.join("\n"));
await writeFile(f.replace(/\.pdf$/, ".tachado.txt"), tach.join("\n"));
console.log(
  `${f.split(/[\/]/).pop()}: ${pdf.numPages} páginas; tachado ${struckChars} de ${allChars} caracteres (${((100 * struckChars) / Math.max(1, allChars)).toFixed(1)}%)`,
);
