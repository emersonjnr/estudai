/**
 * Monta os textos de referência de LEGISLAÇÃO a partir da versão ATUALIZADA ("norma atualizada")
 * do portal da Câmara dos Deputados (fonte oficial). Só artigos que caem nos concursos atendidos (professor e BB).
 *
 *   npx tsx scripts/referencias/extrair-leis.mts <pasta-com-os-html> [trecho-do-nome]   (ex.: "bb-" só gera os do BB)
 *
 * Cada arquivo gerado em referencias/leis/ traz a fonte e a data da consulta no topo.
 * Leis não têm direito autoral (Lei 9.610/98, art. 8º, IV).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";

const dir = process.argv[2];
if (!dir) throw new Error("Informe a pasta com os HTML baixados.");
const SO = process.argv[3] ?? "";
const HOJE = new Date().toISOString().slice(0, 10);
const CAMARA = "https://www2.camara.leg.br/legin/fed";

interface Recorte {
  arquivo: string;
  html: string;
  fonte: string;
  titulo: string;
  artigos: [number, number][]; // intervalos inclusivos (pega também 26-A, 4º-A…)
  nota?: string;
}

const RECORTES: Recorte[] = [
  {
    arquivo: "cf-205-214-educacao.txt",
    html: "cf.html",
    fonte: `${CAMARA}/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html`,
    titulo: "Constituição Federal de 1988 — Da Educação (arts. 205 a 214)",
    artigos: [[205, 214]],
  },
  {
    arquivo: "ldb-1-6-principios.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB (Lei 9.394/1996) — Disposições gerais, princípios e dever de educar (arts. 1º a 7º)",
    artigos: [[1, 7]],
  },
  // Dividido em dois: o trecho inteiro passa do limite por minuto do modelo grátis.
  {
    arquivo: "ldb-21-25-educacao-basica.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Educação básica: níveis e organização (arts. 21 a 25)",
    artigos: [[21, 25]],
  },
  {
    arquivo: "ldb-26-28-curriculo.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Currículo da educação básica, inclusive história e cultura afro-brasileira e indígena (arts. 26 a 28)",
    artigos: [[26, 28]],
  },
  {
    arquivo: "ldb-29-31-educacao-infantil.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Educação Infantil (arts. 29 a 31)",
    artigos: [[29, 31]],
  },
  {
    arquivo: "ldb-32-34-ensino-fundamental.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Ensino Fundamental (arts. 32 a 34)",
    artigos: [[32, 34]],
  },
  {
    arquivo: "ldb-58-60-educacao-especial.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Educação Especial (arts. 58 a 60)",
    artigos: [[58, 60]],
  },
  {
    arquivo: "ldb-61-67-profissionais.txt",
    html: "ldb.html",
    fonte: `${CAMARA}/lei/1996/lei-9394-20-dezembro-1996-362578-normaatualizada-pl.html`,
    titulo: "LDB — Profissionais da educação (arts. 61 a 67)",
    artigos: [[61, 67]],
  },
  {
    arquivo: "eca-direitos-educacao.txt",
    html: "eca.html",
    fonte: `${CAMARA}/lei/1990/lei-8069-13-julho-1990-372211-normaatualizada-pl.html`,
    titulo: "ECA (Lei 8.069/1990) — Disposições preliminares, castigo físico e direito à educação (arts. 1º a 6º, 13, 18-A, 18-B, 53 a 59)",
    artigos: [
      [1, 6],
      [13, 13],
      [18, 18],
      [53, 59],
    ],
  },
  {
    arquivo: "lei-12764-tea.txt",
    html: "l12764.html",
    fonte: `${CAMARA}/lei/2012/lei-12764-27-dezembro-2012-774838-normaatualizada-pl.html`,
    titulo: "Lei 12.764/2012 — Política Nacional de Proteção dos Direitos da Pessoa com TEA",
    artigos: [[1, 8]],
  },
  {
    arquivo: "lbi-27-30-educacao.txt",
    html: "lbi.html",
    fonte: `${CAMARA}/lei/2015/lei-13146-6-julho-2015-781174-normaatualizada-pl.html`,
    titulo: "LBI (Lei 13.146/2015) — Do direito à educação (arts. 27 a 30)",
    artigos: [[27, 30]],
  },
  {
    arquivo: "lei-13185-bullying.txt",
    html: "l13185.html",
    fonte: `${CAMARA}/lei/2015/lei-13185-6-novembro-2015-781868-publicacaooriginal-148595-pl.html`,
    titulo: "Lei 13.185/2015 — Programa de Combate à Intimidação Sistemática (Bullying)",
    artigos: [[1, 8]],
    nota: "Texto da publicação original (a Câmara não tem versão atualizada desta lei). Conferir se houve alteração antes de aprovar questões.",
  },
  // Banco do Brasil (Cesgranrio): Conhecimentos Bancários.
  {
    arquivo: "bb-lei-9613-lavagem.txt",
    html: "l9613.html",
    fonte: `${CAMARA}/lei/1998/lei-9613-3-marco-1998-372359-normaatualizada-pl.html`,
    titulo: "Lei 9.613/1998 — Lavagem de dinheiro: crime, pessoas obrigadas, identificação de clientes e comunicação ao Coaf (arts. 1º e 9º a 12)",
    artigos: [
      [1, 1],
      [9, 12],
    ],
  },
  {
    arquivo: "bb-lei-4595-sfn.txt",
    html: "l4595.html",
    fonte: `${CAMARA}/lei/1960-1969/lei-4595-31-dezembro-1964-353886-normaatualizada-pl.html`,
    titulo:
      "Lei 4.595/1964 — Sistema Financeiro Nacional, Conselho Monetário Nacional, Banco Central e instituições financeiras (arts. 1º a 3º, 6º a 10, 17 e 18)",
    artigos: [
      [1, 3],
      [6, 10],
      [17, 18],
    ],
  },
  {
    arquivo: "bb-lgpd-1-7.txt",
    html: "lgpd.html",
    fonte: `${CAMARA}/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html`,
    titulo: "LGPD (Lei 13.709/2018) — Disposições preliminares, definições, princípios e bases legais (arts. 1º a 7º)",
    artigos: [[1, 7]],
  },
  {
    arquivo: "bb-cdc-bancario.txt",
    html: "cdc.html",
    fonte: `${CAMARA}/lei/1990/lei-8078-11-setembro-1990-365086-normaatualizada-pl.html`,
    titulo:
      "Código de Defesa do Consumidor (Lei 8.078/1990) — Consumidor e fornecedor (inclusive serviço bancário), direitos básicos, práticas abusivas e cobrança de dívidas (arts. 2º, 3º, 6º, 39 e 42)",
    artigos: [
      [2, 3],
      [6, 6],
      [39, 39],
      [42, 42],
    ],
  },
];

function textoLimpo(html: string): string {
  return html
    .replace(/\r?\n/g, " ") // quebras do HTML não são parágrafos (ex.: "Art.<quebra>205.")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/p>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/[ \t\r\f\v]+/g, " ")
    .replace(/ *\n+ */g, "\n")
    .trim();
}

/** Divide em artigos: cada bloco começa em "Art. N" (N, Nº, N-A, Nº-A). */
function artigos(texto: string) {
  const re = /(^|\n)Art\. (\d+)(?:º|°|o)?(-[A-Z])?\.?/g;
  const marcas = [...texto.matchAll(re)].map((m) => ({ idx: m.index! + m[1].length, num: Number(m[2]), suf: m[3] ?? "" }));
  return marcas.map((m, i) => ({ num: m.num, suf: m.suf, texto: texto.slice(m.idx, marcas[i + 1]?.idx ?? texto.length).trim() }));
}

await mkdir("referencias/leis", { recursive: true });
for (const r of RECORTES.filter((x) => x.arquivo.includes(SO))) {
  const html = await readFile(`${dir}/${r.html}`, "utf8");
  const arts = artigos(textoLimpo(html));
  const vistos = new Set<string>();
  const escolhidos = arts.filter((a) => {
    const key = `${a.num}${a.suf}`;
    if (vistos.has(key)) return false; // a 1ª ocorrência é a do texto (o resto pode ser citação)
    const dentro = r.artigos.some(([de, ate]) => a.num >= de && a.num <= ate);
    if (dentro) vistos.add(key);
    return dentro;
  });
  // Corta o rodapé de navegação que às vezes gruda no último artigo.
  const corpo = escolhidos
    .map((a) => a.texto.replace(/\n(Este texto não substitui|Legislação Informatizada|Câmara dos Deputados)[\s\S]*$/i, ""))
    .join("\n\n");
  const cabecalho = [
    `[LEGISLAÇÃO — texto oficial]`,
    r.titulo,
    `Fonte: ${r.fonte}`,
    `Consultado em: ${HOJE}`,
    r.nota ? `Observação: ${r.nota}` : null,
    `---`,
  ]
    .filter(Boolean)
    .join("\n");
  await writeFile(`referencias/leis/${r.arquivo}`, `${cabecalho}\n${corpo}\n`, "utf8");
  console.log(`${r.arquivo}: ${escolhidos.length} artigos, ${corpo.length} caracteres`);
}
