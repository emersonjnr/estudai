/**
 * Leis de Santos → referencias/leis/santos-*.txt (texto oficial, em partes, para aula guiada e questões inéditas).
 *
 * Fonte: portal de legislação da Prefeitura de Santos (egov.santos.sp.gov.br/legis). Antes de rodar, baixe e extraia
 * numa pasta (a mesma da linha de comando):
 *   doc-12212.vigente.txt  Estatuto dos Funcionários (Lei 4.623/84, consolidada)  ← pdf-tachado.mts (tira o riscado)
 *   doc-9596.vigente.txt   Lei Orgânica do Município (consolidada)                ← pdf-tachado.mts
 *   doc-8928.vigente.txt   Plano Municipal de Educação (Lei 3.914/2021)           ← pdf-tachado.mts
 *   doc-3831.txt           LC 752/2012, texto ORIGINAL (.doc salvo como texto)
 *   am-<id>.txt            leis que alteram a LC 752 (texto de cada uma)
 *
 * A LC 752 oficial é só o texto de 2012: os artigos que leis posteriores alteraram saem do texto original e entram,
 * no fim, as próprias leis alteradoras (com a redação nova). Assim nenhuma questão cobra redação revogada.
 *
 *   npx tsx scripts/referencias/leis-santos.mts <pasta>
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("uso: leis-santos.mts <pasta com os textos>");
const HOJE = new Date().toISOString().slice(0, 10);
const read = async (f: string) =>
  (await readFile(path.join(dir, f), "utf8"))
    .replace(/^﻿/, "")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/^ +/gm, "")
    // Rodapé de página dos PDFs: "PA 32072/2021-04", "Formalizado por TFV 23".
    .replace(/(^|\s)PA \d+\/\d{4}-\d+(?=\s|$)/g, "$1")
    .replace(/(^|\s)Formalizado por [A-Z]{2,6} \d+(?=\s|$)/g, "$1")
    .replace(/^ +| +$/gm, "")
    .replace(/\n{2,}(?=[a-zà-ú])/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const out: { file: string; chars: number }[] = [];
async function write(file: string, title: string, fonte: string, body: string, nota = "") {
  const text = `[LEGISLAÇÃO — texto oficial]\n${title}\nFonte: ${fonte}\nConsultado em: ${HOJE}${nota ? `\n${nota}` : ""}\n---\n${body.trim()}\n`;
  await writeFile(`referencias/leis/${file}`, text);
  out.push({ file, chars: text.length });
}

/** Linhas entre o título que começa com `from` (inclusive) e o que começa com `to` (exclusive). */
function slice(text: string, from: RegExp, to: RegExp | null) {
  const lines = text.split("\n");
  const a = lines.findIndex((l) => from.test(l));
  if (a < 0) throw new Error(`não achei ${from}`);
  const b = to ? lines.findIndex((l, i) => i > a && to.test(l)) : lines.length;
  if (b < 0) throw new Error(`não achei ${to}`);
  return lines.slice(a, b).join("\n");
}

// ---------------- Estatuto dos Funcionários Públicos Municipais (Lei 4.623/84) ----------------
const EST = "https://egov.santos.sp.gov.br/legis/documents/12212/view";
const est = await read("doc-12212.vigente.txt");
const estParts: [string, string, RegExp, RegExp | null][] = [
  ["santos-estatuto-1-provimento.txt", "Disposições preliminares e provimento de cargos (arts. 1º e seguintes)", /^TÍTULO I$/, /^CAPÍTULO II$/],
  ["santos-estatuto-2-exercicio-vacancia.txt", "Exercício, vacância, tempo de serviço e progressão", /^CAPÍTULO II$/, /^TÍTULO IV$/],
  ["santos-estatuto-3-vantagens.txt", "Direitos e vantagens de ordem pecuniária", /^TÍTULO IV$/, /^TÍTULO V$/],
  ["santos-estatuto-4-ferias-licencas.txt", "Férias, licenças, disponibilidade, aposentadoria e direito de petição", /^TÍTULO V$/, /^TÍTULO VI$/],
  ["santos-estatuto-5-deveres-penalidades.txt", "Deveres, proibições, responsabilidade e penalidades", /^TÍTULO VI$/, /^CAPÍTULO V$/],
  ["santos-estatuto-6-processo-disciplinar.txt", "Prisão administrativa, suspensão preventiva e procedimentos disciplinares", /^CAPÍTULO V$/, null],
];
// "CAPÍTULO II/V" se repetem; recorta por posição a partir do título anterior.
{
  const lines = est.split("\n");
  const idx = (re: RegExp, after: number) => lines.findIndex((l, i) => i > after && re.test(l));
  let cursor = -1;
  const bounds: number[] = [];
  for (const [, , from] of estParts) {
    const i = idx(from, cursor);
    if (i < 0) throw new Error(`Estatuto: não achei ${from}`);
    bounds.push(i);
    cursor = i;
  }
  bounds.push(lines.length);
  for (const [k, [file, sub]] of estParts.entries())
    await write(
      file,
      `Lei nº 4.623/1984 — Estatuto dos Funcionários Públicos Municipais de Santos — ${sub}`,
      EST,
      lines.slice(bounds[k], bounds[k + 1]).join("\n"),
      "Texto consolidado pela Prefeitura; trechos revogados ou com redação antiga (riscados no original) foram retirados.",
    );
}

// ---------------- Lei Orgânica do Município ----------------
const LOM = "https://egov.santos.sp.gov.br/legis/documents/9596/view";
const lom = await read("doc-9596.vigente.txt");
await write(
  "santos-lom-1-organizacao.txt",
  "Lei Orgânica do Município de Santos — princípios, organização, competências e vedações",
  LOM,
  slice(lom, /^TÍTULO I$/, /^TÍTULO II$/),
);
await write(
  "santos-lom-2-administracao.txt",
  "Lei Orgânica do Município de Santos — administração municipal (organização e Guarda Civil)",
  LOM,
  slice(lom, /^TÍTULO IV$/, /^SEÇÃO III$/),
);
await write(
  "santos-lom-3-servidor.txt",
  "Lei Orgânica do Município de Santos — do servidor público municipal e dos atos municipais",
  LOM,
  slice(lom, /^SEÇÃO III$/, /^CAPÍTULO III$/),
);
{
  // A seção "DA EDUCAÇÃO" é a SEÇÃO IV do Capítulo da Política Social (a primeira SEÇÃO IV é a dos Auxiliares).
  const politicaSocial = lom.slice(lom.indexOf("DA POLÍTICA SOCIAL"));
  const educacao = slice(politicaSocial, /^SEÇÃO IV$/, /^SEÇÃO V$/);
  const protecao = slice(politicaSocial, /^SEÇÃO XI$/, /^TÍTULO VIII$/);
  await write(
    "santos-lom-4-educacao.txt",
    "Lei Orgânica do Município de Santos — da educação e da proteção especial",
    LOM,
    `${educacao}\n\n${protecao}`,
  );
}

// ---------------- Plano Municipal de Educação (Lei 3.914/2021) ----------------
const pme = await read("doc-8928.vigente.txt");
await write(
  "santos-pme-lei-3914-2021.txt",
  "Lei nº 3.914/2021 — Plano Municipal de Educação de Santos (PME 2021–2031): artigos e as 20 metas",
  "https://egov.santos.sp.gov.br/legis/documents/8928/view",
  (() => {
    // Artigos da lei + o enunciado de cada uma das 20 metas (na parte detalhada do Anexo, o texto em maiúsculas entre o
    // título "META N: …" e "DIAGNÓSTICO"); o diagnóstico longo fica de fora.
    const lines = pme.split("\n");
    const anexo = lines.findIndex((l) => /^ANEXO ÚNICO/.test(l));
    if (anexo < 0) throw new Error("PME: não achei o Anexo Único");
    const metas: string[] = [];
    for (let n = 1; n <= 20; n++) {
      const i = lines.findIndex((l) => new RegExp(`^META ${n}\\s*[:\\-–]\\s*[A-ZÀ-Ú0-9 ,º\\-]+$`).test(l) && l === l.toUpperCase());
      if (i < 0) throw new Error(`PME: não achei o enunciado da META ${n}`);
      const end = lines.findIndex((l, k) => k > i && /^DIAGN[ÓO]STICO/i.test(l));
      metas.push(`${lines[i]}\n${lines.slice(i + 1, end).join(" ")}`);
    }
    return `${lines.slice(0, anexo).join("\n")}\n\nANEXO ÚNICO — METAS DO PME 2021–2031\n\n${metas.join("\n\n")}`;
  })(),
  'Atenção: no texto oficial a Meta 2 traz "99% (NOVENTA E OITO POR CENTO)" (número e extenso divergem); não cobrar esse percentual.',
);

// ---------------- LC 752/2012 — Estatuto do Magistério ----------------
const lc = await read("doc-3831.txt");
/** Artigos da LC 752 alterados por leis posteriores (as leis alteradoras entram no fim, com a redação nova). */
const ALTERADOS = new Set(["6", "10", "12", "32", "33", "58", "59", "60", "61", "102"]);
const AMEND: [string, string][] = [
  ["am-3959.txt", "LC 768/2012"],
  ["am-5011.txt", "LC 847/2014"],
  ["am-5290.txt", "LC 877/2015"],
  ["am-9999.txt", "LC 1.210/2023"],
  ["am-10553.txt", "LC 1.248/2024"],
  ["am-10621.txt", "LC 1.265/2024"],
  ["am-10623.txt", "LC 1.267/2024"],
  ["am-11334.txt", "LC 1.296/2025"],
];
{
  const body = lc.split(/\nANEXO I\b/)[0];
  // Divide em blocos que começam em "Art. N" (ou título); tira os alterados.
  const blocks = body.split(/\n(?=Art\. ?\d+[º°]?(?:-[A-Z])?\.? )/);
  const kept = blocks.filter((b) => {
    const n = /^Art\. ?(\d+)/.exec(b)?.[1];
    return !n || !ALTERADOS.has(n);
  });
  const removed = blocks.length - kept.length;
  if (removed !== ALTERADOS.size) throw new Error(`LC 752: esperava tirar ${ALTERADOS.size} artigos, tirei ${removed}`);
  const texto = kept.join("\n");
  const cut = (s: string) => s.split(/\n(?=CAPÍTULO V\b)/);
  const [a, b] = cut(texto);
  const nota = `Texto original de 2012. Os arts. ${[...ALTERADOS].join(", ")} e os anexos foram alterados depois e NÃO estão aqui: a redação vigente está nas leis alteradoras (arquivo santos-lc752-3-alteracoes.txt).`;
  await write(
    "santos-lc752-1-disposicoes-gerais.txt",
    "Lei Complementar nº 752/2012 — Estatuto e Plano de Carreira do Magistério Público de Santos — disposições preliminares e gerais",
    "https://egov.santos.sp.gov.br/legis/documents/3831/view",
    a,
    nota,
  );
  await write(
    "santos-lc752-2-carreira-direitos.txt",
    "Lei Complementar nº 752/2012 — Estatuto do Magistério de Santos — evolução funcional, direitos e deveres, gratificações, disposições finais",
    "https://egov.santos.sp.gov.br/legis/documents/3831/view",
    `CAPÍTULO V${b ?? ""}`,
    nota,
  );
  const alteracoes: string[] = [];
  for (const [f, nome] of AMEND) {
    const t = (await read(f)).replace(/^PA [^\n]*\n|Formalizado por [A-Z]+ \d+\n?/gm, "");
    alteracoes.push(`===== ${nome} =====\n${t.split(/\nRegistre-se e publique-se|\nPalácio "José Bonifácio"/i)[0].trim()}`);
  }
  await write(
    "santos-lc752-3-alteracoes.txt",
    "Lei Complementar nº 752/2012 — Estatuto do Magistério de Santos — leis que alteraram a LC 752 (redação vigente dos dispositivos alterados)",
    "https://egov.santos.sp.gov.br/legis (LC 768/2012, 847/2014, 877/2015, 1.210/2023, 1.248/2024, 1.265/2024, 1.267/2024 e 1.296/2025)",
    alteracoes.join("\n\n"),
  );
}

for (const o of out) console.log(`${String(o.chars).padStart(7)}  referencias/leis/${o.file}`);
