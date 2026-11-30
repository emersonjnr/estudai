/** Conserta texto de PDF cujo Windows-1252 foi lido como MacRoman ("P˙blico" → "Público"). Uso: tsx fix-macroman.mts arquivo.txt */
import { readFile, writeFile } from "node:fs/promises";
const MAC = "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ";
if ([...MAC].length !== 128) throw new Error(`tabela MacRoman com ${[...MAC].length} posições`);
const win = new TextDecoder("windows-1252");
// Pontuação que também aparece correta no texto: não mexe (–, —, …, •, °; aspas viram Ó e Õ).
const KEEP = new Set("–—…•° ");
const map = new Map<string, string>();
[...MAC].forEach((ch, i) => { if (!KEEP.has(ch)) map.set(ch, win.decode(new Uint8Array([0x80 + i]))); });
// O PDF mistura fontes: algumas linhas vêm trocadas, outras certas. Só conserta a linha que tem marca clara de troca
// (caracteres que não existem em português correto: ˙ · „ ı ’ ” ‚ ‰ ¡ ¬ ˆ ˜).
const MARK = /[˙·„ı’”‚‰¡¬ˆ˜«√»]/;
const fixAll = (s: string) => [...s].map((c) => map.get(c) ?? c).join("");
// Linha sem marca: conserta só a palavra com maiúscula acentuada no meio de minúsculas ("ConsciÍncia").
const fixLine = (l: string) => (MARK.test(l) ? fixAll(l) : l.replace(/\S*\p{Ll}[ÁÍÌÛÓÔÒÚÙÂÊËÈÎÏ]\p{Ll}\S*/gu, fixAll));
export function fixMacRoman(s: string) { return s.split("\n").map(fixLine).join("\n"); }
for (const f of process.argv.slice(2)) {
  const out = fixMacRoman(await readFile(f, "utf8"));
  await writeFile(f.replace(/\.txt$/, ".fix.txt"), out);
  console.log(out.slice(0, 200));
}
