/**
 * Textos OFICIAIS das normas do edital de Praia Grande 003/2026 (professores, IBAM) para gerar questões inéditas.
 * Lê o HTML do Planalto (Windows-1252; tira o texto revogado riscado), o da Câmara (norma atualizada) e os PDFs do MEC/CNE,
 * recorta só os artigos cobrados e grava em referencias/leis/pg-*.txt com fonte e data no topo.
 * Texto acima de ~22 mil letras é dividido em partes (pg-x-p1.txt, pg-x-p2.txt) nos limites de artigo.
 *
 *   npx tsx scripts/referencias/extrair-normas-pg.mts <pasta-com-os-arquivos-baixados>
 *
 * Leis e atos oficiais não têm direito autoral (Lei 9.610/98, art. 8º, IV).
 */
import { readFile, writeFile } from "node:fs/promises";
import { extractText, getDocumentProxy } from "unpdf";

const dir = process.argv[2];
if (!dir) throw new Error("Informe a pasta com os arquivos baixados.");
const HOJE = new Date().toISOString().slice(0, 10);
const PL = "https://www.planalto.gov.br/ccivil_03";
const CNE = "https://www.gov.br/mec/pt-br/cne";
const CAMARA = "https://www2.camara.leg.br/legin/fed";
const CF = `${CAMARA}/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html`;
const LDB = `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`;
const MAX = 22_000;

interface Norma {
  arquivo: string;
  fonte: string;
  titulo: string;
  /** Arquivo baixado (em `dir`; "../leis/x" para os que já existiam). */
  de: string;
  /** Intervalos inclusivos de artigos; sem isso, a norma inteira. */
  artigos?: [number, number][];
  /** Artigos com sufixo fora dos intervalos (ex.: "79-B"). */
  extras?: string[];
  nota?: string;
}

const NORMAS: Norma[] = [
  {
    arquivo: "pg-cf-37.txt",
    de: "../leis/cf.html",
    fonte: CF,
    titulo: "Constituição Federal de 1988 — Administração Pública (art. 37)",
    artigos: [[37, 37]],
  },
  {
    arquivo: "pg-cf-227.txt",
    de: "../leis/cf.html",
    fonte: CF,
    titulo: "Constituição Federal de 1988 — Da criança, do adolescente e do jovem (art. 227)",
    artigos: [[227, 227]],
  },
  {
    arquivo: "pg-eca.txt",
    de: "../leis/eca.html",
    fonte: `${CAMARA}/lei/1990/lei-8069-13-julho-1990-372211-normaatualizada-pl.html`,
    titulo: "ECA (Lei 8.069/1990) — arts. 4º a 6º, 15 a 18-B, 53 a 59 e 70 a 70-B",
    artigos: [
      [4, 6],
      [15, 18],
      [53, 59],
      [70, 70],
    ],
  },
  {
    arquivo: "pg-ldb-8-14.txt",
    de: "../leis/ldb.html",
    fonte: LDB,
    titulo: "LDB (Lei 9.394/1996) — Organização da educação nacional e incumbências (arts. 8º a 14)",
    artigos: [[8, 14]],
  },
  {
    arquivo: "pg-ldb-37-38-79b.txt",
    de: "../leis/ldb.html",
    fonte: LDB,
    titulo: "LDB — Educação de Jovens e Adultos (arts. 37 e 38) e Dia Nacional da Consciência Negra (art. 79-B)",
    artigos: [[37, 38]],
    extras: ["79-B"],
  },
  {
    arquivo: "pg-lgpd-14.txt",
    de: "../leis-bb/lgpd.html",
    fonte: `${CAMARA}/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html`,
    titulo: "LGPD (Lei 13.709/2018) — Tratamento de dados de crianças e adolescentes (art. 14)",
    artigos: [[14, 14]],
  },
  {
    arquivo: "pg-l10639.txt",
    de: "l10639.htm",
    fonte: `${PL}/leis/2003/l10.639.htm`,
    titulo: "Lei 10.639/2003 — História e Cultura Afro-Brasileira (inclui os arts. 26-A e 79-B na LDB)",
  },
  {
    arquivo: "pg-l11645.txt",
    de: "l11645.htm",
    fonte: `${PL}/_ato2007-2010/2008/lei/l11645.htm`,
    titulo: "Lei 11.645/2008 — História e Cultura Afro-Brasileira e Indígena (nova redação do art. 26-A da LDB)",
  },
  {
    arquivo: "pg-l14533.txt",
    de: "l14533.htm",
    fonte: `${PL}/_ato2023-2026/2023/lei/l14533.htm`,
    titulo: "Lei 14.533/2023 — Política Nacional de Educação Digital",
  },
  {
    arquivo: "pg-l14811.txt",
    de: "l14811.htm",
    fonte: `${PL}/_ato2023-2026/2024/lei/l14811.htm`,
    titulo: "Lei 14.811/2024 — Proteção contra a violência nos estabelecimentos educacionais (arts. 1º a 3º)",
    artigos: [[1, 3]],
  },
  {
    arquivo: "pg-l15100.txt",
    de: "l15100.htm",
    fonte: `${PL}/_ato2023-2026/2025/lei/l15100.htm`,
    titulo: "Lei 15.100/2025 — Uso de aparelhos eletrônicos portáteis pessoais nas escolas",
  },
  {
    arquivo: "pg-d12385.txt",
    de: "d12385.htm",
    fonte: `${PL}/_ato2023-2026/2025/decreto/d12385.htm`,
    titulo: "Decreto 12.385/2025 — Regulamenta a Lei 15.100/2025",
  },
  {
    arquivo: "pg-l15211.txt",
    de: "l15211.htm",
    fonte: `${PL}/_ato2023-2026/2025/lei/l15211.htm`,
    titulo: "Lei 15.211/2025 — Estatuto Digital da Criança e do Adolescente (arts. 1º a 8º)",
    artigos: [[1, 8]],
  },
  {
    arquivo: "pg-d12880.txt",
    de: "d12880.htm",
    fonte: `${PL}/_ato2023-2026/2026/decreto/d12880.htm`,
    titulo: "Decreto 12.880/2026 — Direitos da criança e do adolescente no ambiente digital (arts. 3º a 6º)",
    artigos: [[3, 6]],
  },
  {
    arquivo: "pg-l15388-pne.txt",
    de: "l15388.htm",
    fonte: `${PL}/_ato2023-2026/2026/lei/l15388.htm`,
    titulo: "Lei 15.388/2026 — Plano Nacional de Educação (texto da lei, sem o anexo de metas)",
    artigos: [[1, 40]],
  },
  {
    arquivo: "pg-d12686.txt",
    de: "d12686.htm",
    fonte: `${PL}/_ato2023-2026/2025/decreto/d12686.htm`,
    titulo: "Decreto 12.686/2025 — Política Nacional de Educação Especial Inclusiva (redação atualizada, com o Decreto 12.773/2025)",
  },
  {
    arquivo: "pg-rcp-1-2004.txt",
    de: "res012004.pdf",
    fonte: `${CNE}/pdf/resolucoes-do-cne/cp/2004/res012004.pdf`,
    titulo: "Resolução CNE/CP 1/2004 — Diretrizes para a Educação das Relações Étnico-Raciais",
  },
  {
    arquivo: "pg-rceb-5-2012.txt",
    de: "rceb005_12.pdf",
    fonte: `${CNE}/pdf/resolucoes-do-cne/ceb/2012/rceb005_12.pdf`,
    titulo: "Resolução CNE/CEB 5/2012 — Diretrizes para a Educação Escolar Indígena",
  },
  {
    arquivo: "pg-rceb-8-2012.txt",
    de: "rceb008_12.pdf",
    fonte: `${CNE}/pdf/resolucoes-do-cne/ceb/2012/rceb008_12.pdf`,
    titulo: "Resolução CNE/CEB 8/2012 — Diretrizes para a Educação Escolar Quilombola",
  },
  {
    arquivo: "pg-rceb-1-2022.txt",
    de: "rceb001_22.pdf",
    fonte: `${CNE}/pdf/resolucoes-do-cne/ceb/2022/rceb001_22.pdf`,
    titulo: "Resolução CNE/CEB 1/2022 — Normas sobre Computação na Educação Básica (complemento à BNCC)",
  },
  {
    arquivo: "pg-rceb-1-2024.txt",
    de: "rceb001_24.pdf",
    fonte: `${CNE}/pdf/resolucoes-do-cne/ceb/2024/rceb001_24.pdf`,
    titulo: "Resolução CNE/CEB 1/2024 — Diretrizes de Qualidade e Equidade para a Educação Infantil",
  },
  {
    arquivo: "pg-rceb-2-2025.txt",
    de: "rceb002_25.pdf",
    fonte: `${CNE}/2025/marco/rceb002_25.pdf`,
    titulo: "Resolução CNE/CEB 2/2025 — Dispositivos digitais e educação digital e midiática",
  },
  {
    arquivo: "pg-rceb-3-2025.txt",
    de: "rceb003_25.pdf",
    fonte: `${CNE}/2025/abril/rceb003_25.pdf`,
    titulo: "Resolução CNE/CEB 3/2025 — Diretrizes Operacionais para a EJA",
    nota: "Alterada pela Resolução CNE/CEB 6/2025 (art. 18-A, transição), em pg-rceb-6-2025.txt.",
  },
  {
    arquivo: "pg-rceb-6-2025.txt",
    de: "rceb006_25.pdf",
    fonte: `${CNE}/2025/julho-2025/rceb006_25.pdf`,
    titulo: "Resolução CNE/CEB 6/2025 — Altera a Resolução CNE/CEB 3/2025 (EJA)",
  },
];

async function texto(n: Norma): Promise<string> {
  const buf = await readFile(`${dir}/${n.de}`);
  if (n.de.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: true });
    // Tira o rodapé de cada página ("(*) Resolução ... Diário Oficial" e o número da página).
    return (text as string)
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n\(\*\)[^\n]*/g, "")
      .replace(/\n\d{1,3}(?=\n)/g, "");
  }
  // Planalto: Windows-1252; Câmara: UTF-8.
  const raw = n.de.endsWith(".htm") ? new TextDecoder("windows-1252").decode(buf) : buf.toString("utf8");
  return raw
    .replace(/\r?\n/g, " ")
    .replace(/<(strike|s|del)\b[\s\S]*?<\/\1>/gi, " ") // texto revogado/alterado vem riscado
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/p>|<br\s*\/?>|<\/div>|<\/tr>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/[ \t\r\f\v]+/g, " ")
    .replace(/ *\n+ */g, "\n")
    .trim();
}

/** Blocos que começam em "Art. N" (N, Nº, N-A…) no começo de linha ou depois de espaço (PDF). */
function artigos(t: string) {
  const re = /(^|\n|\s)Art\. ?(\d+)\s?(?:º|°|o)?(-[A-Z])?\.?/g;
  const m = [...t.matchAll(re)].map((x) => ({ idx: x.index! + x[1].length, num: Number(x[2]), suf: x[3] ?? "" }));
  return m.map((a, i) => ({ ...a, texto: t.slice(a.idx, m[i + 1]?.idx ?? t.length).trim() }));
}

const FIM = /\n(Brasília, \d|Este texto não substitui|Legislação Informatizada)[\s\S]*$/;

for (const n of NORMAS) {
  const arts = artigos(await texto(n));
  const vistos = new Set<string>();
  const escolhidos = arts.filter((a) => {
    const key = `${a.num}${a.suf}`;
    if (vistos.has(key)) return false; // a 1ª ocorrência é a do texto; as outras costumam ser citação
    const dentro = n.artigos ? n.artigos.some(([de, ate]) => a.num >= de && a.num <= ate) || (n.extras ?? []).includes(key) : true;
    if (dentro) vistos.add(key);
    return dentro;
  });
  const blocos = escolhidos.map((a) => a.texto.replace(FIM, "").trim()).filter(Boolean);
  // Divide em partes de até MAX letras, sem cortar artigo.
  const partes: string[][] = [[]];
  let tam = 0;
  for (const b of blocos) {
    if (tam + b.length > MAX && partes.at(-1)!.length) {
      partes.push([]);
      tam = 0;
    }
    partes.at(-1)!.push(b);
    tam += b.length;
  }
  for (const [i, p] of partes.entries()) {
    const nome = partes.length > 1 ? n.arquivo.replace(/\.txt$/, `-p${i + 1}.txt`) : n.arquivo;
    const cab = [
      "[LEGISLAÇÃO — texto oficial]",
      n.titulo + (partes.length > 1 ? ` — parte ${i + 1} de ${partes.length}` : ""),
      `Fonte: ${n.fonte}`,
      `Consultado em: ${HOJE}`,
      n.nota ? `Observação: ${n.nota}` : null,
      "---",
    ]
      .filter(Boolean)
      .join("\n");
    const corpo = p.join("\n\n");
    await writeFile(`referencias/leis/${nome}`, `${cab}\n${corpo}\n`, "utf8");
    console.log(`${nome}: ${p.length} artigos, ${corpo.length} letras`);
  }
}
