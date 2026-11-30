/**
 * Estrutura os assuntos de um edital (conteúdo programático → assuntos por matéria) com IA barata.
 * Os NÚMEROS da prova (questões, pesos, duração, nota mínima) ficam em referencias/editais/<edital>.config.json,
 * conferidos à mão no PDF; a IA só divide o conteúdo de cada matéria em assuntos.
 *
 * Cada assunto vem com um trecho copiado do edital; o script confere que o trecho existe no texto e descarta o que não existir.
 * Saída: referencias/editais/<edital>.assuntos.json (para revisar e depois gerar a migração com to-sql.mts).
 *
 * Uso: AI_MODE=prod npx tsx scripts/editais/estruturar.mts referencias/editais/<edital>.config.json referencias/editais/<edital>.anexo.txt [--so chave] [--seco] [--reconferir]
 */
import { config } from "dotenv";
import { readFile, writeFile } from "node:fs/promises";
import { runTask } from "../../src/ai/client";
import * as prompt from "../../src/ai/prompts/estruturar-edital";
config({ path: ".env.local" });

type Section = { key: string; materia: string; start: string; end: string };
type Cfg = { concurso: string; sections: Section[] };

const [cfgPath, textPath] = process.argv.slice(2);
const only = process.argv.includes("--so") ? process.argv[process.argv.indexOf("--so") + 1] : null;
if (!cfgPath || !textPath) throw new Error("uso: estruturar.mts <config.json> <texto.txt> [--so chave]");
const cfg: Cfg = JSON.parse(await readFile(cfgPath, "utf8"));
const text = await readFile(textPath, "utf8");
const outPath = cfgPath.replace(/\.config\.json$/, ".assuntos.json");
const out: Record<string, unknown> = await readFile(outPath, "utf8")
  .then(JSON.parse)
  .catch(() => ({}));

/**
 * Normaliza para comparar trechos: só letras e números (sem acento, espaço, pontuação nem hifenização de PDF),
 * e sem a numeração dos itens ("1.2."), que o modelo costuma pular ao juntar itens vizinhos.
 */
const norm = (s: string) =>
  s
    // "1.2." em qualquer lugar; "3." só no começo da linha ou depois de ";"/":" (para não apagar anos como "MEC, 2018.").
    .replace(/(^|\s)\d+(\.\d+)+\.(?=\s)/g, " ")
    .replace(/(^|[;:])\s*\d+\.(?=\s)/gm, "$1 ")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
type Saved = { assuntos: { trecho_do_edital: string }[]; descartados: { trecho_do_edital: string }[] };
// O modelo às vezes junta dois trechos do edital com " / " ou "…": cada pedaço precisa estar no texto.
const grounded = (hay: string) => (t: { trecho_do_edital: string }) => {
  const pieces = t.trecho_do_edital
    .split(/\s+\/\s+|…|\.\.\./)
    .map(norm)
    .filter((p) => p.length > 0);
  return pieces.length > 0 && norm(t.trecho_do_edital).length >= 8 && pieces.every((p) => p.length >= 4 && hay.includes(p));
};

function slice(sec: Section) {
  const a = text.indexOf(sec.start);
  if (a < 0) throw new Error(`início não achado: ${sec.key} (${sec.start})`);
  const b = sec.end ? text.indexOf(sec.end, a + sec.start.length) : text.length;
  if (b < 0) throw new Error(`fim não achado: ${sec.key} (${sec.end})`);
  // Tira rodapés ("Página N de M" ou só o número da página) que caem no meio do conteúdo.
  return text
    .slice(a, b)
    .replace(/^(Página \d+ de \d+|\d{1,3})[ \t]*\r?\n/gm, "")
    .trim();
}

let cost = 0;
for (const sec of cfg.sections) {
  if (only && sec.key !== only) continue;
  const body = slice(sec);
  // --reconferir: refaz só a checagem dos trechos (sem IA), por exemplo depois de melhorar a normalização.
  if (process.argv.includes("--reconferir")) {
    const s = out[sec.key] as Saved | undefined;
    if (!s) continue;
    const all = [...s.assuntos, ...s.descartados];
    const ok = all.filter(grounded(norm(body)));
    Object.assign(s, { assuntos: ok, descartados: all.filter((t) => !ok.includes(t)) });
    console.log(`${sec.key}: ${ok.length} assuntos (${all.length - ok.length} descartados)`);
    await writeFile(outPath, JSON.stringify(out, null, 2) + "\n");
    continue;
  }
  // Já feita: pula (para refazer, rode com --so <chave>).
  if (!only && out[sec.key] && !process.argv.includes("--seco")) continue;
  if (process.argv.includes("--seco")) {
    console.log(
      `${sec.key}: ${body.length} caracteres · começa "${body.slice(0, 50).replace(/\n/g, " ")}" · termina "${body.slice(-50).replace(/\n/g, " ")}"`,
    );
    continue;
  }
  const r = await runTask({
    task: "estruturar_edital_texto",
    promptVersion: prompt.VERSION,
    system: prompt.system,
    input: prompt.buildInput({ concurso: cfg.concurso, materia: sec.materia, texto: body }),
    schema: prompt.schema,
  });
  cost += r.usage.costUsd;
  const ok = r.data.assuntos.filter(grounded(norm(body)));
  const dropped = r.data.assuntos.filter((t) => !ok.includes(t));
  out[sec.key] = {
    materia: sec.materia,
    model: r.model,
    prompt: prompt.VERSION,
    chars: body.length,
    assuntos: ok,
    descartados: dropped,
    bibliografia: r.data.bibliografia,
  };
  console.log(`${sec.key}: ${body.length} caracteres → ${ok.length} assuntos (${dropped.length} descartados) · US$ ${r.usage.costUsd.toFixed(4)}`);
  await writeFile(outPath, JSON.stringify(out, null, 2) + "\n");
}
console.log(`total: US$ ${cost.toFixed(4)} → ${outPath}`);
