/**
 * Cursos base: o que precisa saber ANTES de assuntos difíceis do edital (lógica antes de Java, porcentagem antes de
 * probabilidade…). Cada lição é um tópico do catálogo (slug `base-<curso>-NN`), com aula guiada, cards e questões.
 * Um curso entra na trilha de um concurso quando o edital tem pelo menos MIN_DEPENDENTES assuntos que dependem dele.
 */
export interface BaseCourse {
  slug: string;
  title: string;
  /** Uma frase: para que serve. */
  pitch: string;
  /** Assuntos de prova (matéria › assunto, de src/domain/past-topics.ts) que dependem deste curso. */
  needs: { area: string; subtopics?: string[] }[];
  /** Mínimo de assuntos dependentes para entrar (padrão MIN_DEPENDENTES). Inglês costuma ser 1 assunto só no edital. */
  min?: number;
  /** Na ordem de ensinar. `n` é fixo (vira o slug base-<curso>-NN); lição nova ganha o próximo n, em qualquer posição. */
  lessons: { n: number; title: string; sub: string }[];
  /** Matéria das provas a que as lições pertencem (com `sub`, o assunto de prova: filtro e questões reais da lição). */
  area: string;
}

export const MIN_DEPENDENTES = 2;

const PROG = [
  "Lógica de programação e algoritmos",
  "Estruturas de dados, busca e ordenação",
  "Java",
  "Python",
  "JavaScript, TypeScript e desenvolvimento web",
  "Desenvolvimento mobile",
  "Outras linguagens de programação",
  "Engenharia de software",
];

export const BASE_COURSES: BaseCourse[] = [
  {
    slug: "logica",
    title: "Lógica de programação",
    pitch: "A base para Java, Python, estruturas de dados e qualquer questão com código.",
    needs: [{ area: "informatica", subtopics: PROG }],
    area: "informatica",
    lessons: [
      { n: 1, title: "Algoritmos, pseudocódigo e fluxogramas", sub: "Lógica de programação e algoritmos" },
      { n: 2, title: "Variáveis, tipos de dados e operadores", sub: "Lógica de programação e algoritmos" },
      { n: 9, title: "Operadores lógicos e tabela-verdade no código", sub: "Lógica de programação e algoritmos" },
      { n: 3, title: "Estruturas condicionais (se, senão, escolha)", sub: "Lógica de programação e algoritmos" },
      { n: 4, title: "Estruturas de repetição (enquanto, para, faça-enquanto)", sub: "Lógica de programação e algoritmos" },
      { n: 5, title: "Vetores, matrizes e strings", sub: "Lógica de programação e algoritmos" },
      { n: 6, title: "Funções, parâmetros e retorno", sub: "Lógica de programação e algoritmos" },
      { n: 10, title: "Escopo de variáveis e passagem por valor e por referência", sub: "Lógica de programação e algoritmos" },
      { n: 7, title: "Recursão", sub: "Lógica de programação e algoritmos" },
      { n: 11, title: "Busca e ordenação: as ideias por trás", sub: "Estruturas de dados, busca e ordenação" },
      { n: 12, title: "Orientação a objetos: classe, objeto, atributo e método", sub: "Lógica de programação e algoritmos" },
      { n: 8, title: "Teste de mesa: rastrear o código passo a passo", sub: "Lógica de programação e algoritmos" },
    ],
  },
  {
    slug: "computacao",
    title: "Fundamentos de computação",
    pitch: "Como o computador, a internet e os dados funcionam por dentro, sem jargão.",
    needs: [
      {
        area: "informatica",
        subtopics: [
          "Hardware",
          "Windows e sistema operacional",
          "Linux",
          "Sistemas Android e iOS",
          "Redes de computadores",
          "Segurança da informação",
          "Nuvem e infraestrutura",
          "DevOps e automação (Ansible, contêineres, CI/CD)",
          "Banco de dados: conceitos, SGBD e transações",
          "Banco de dados: modelagem conceitual (entidade-relacionamento)",
          "Banco de dados: modelo relacional, normalização e SQL",
          "Banco de dados: NoSQL (MongoDB e outros)",
          "Data warehouse, BI e big data",
        ],
      },
    ],
    area: "informatica",
    lessons: [
      { n: 1, title: "Bits, bytes e sistemas de numeração (binário e hexadecimal)", sub: "Hardware" },
      { n: 7, title: "Codificação de caracteres: ASCII e Unicode", sub: "Hardware" },
      { n: 2, title: "Hardware: processador, memória e armazenamento", sub: "Hardware" },
      { n: 8, title: "Hierarquia de memória: registradores, cache, RAM e disco", sub: "Hardware" },
      { n: 3, title: "Sistema operacional: processos, memória e arquivos", sub: "Windows e sistema operacional" },
      { n: 9, title: "Arquivos, pastas e sistemas de arquivos", sub: "Windows e sistema operacional" },
      { n: 4, title: "Redes e internet: IP, DNS e HTTP", sub: "Redes de computadores" },
      { n: 10, title: "Segurança: senhas, criptografia e ameaças comuns", sub: "Segurança da informação" },
      { n: 11, title: "Nuvem e virtualização: o básico", sub: "Nuvem e infraestrutura" },
      { n: 5, title: "Programas, compiladores e interpretadores", sub: "Lógica de programação e algoritmos" },
      { n: 6, title: "Dados e bancos de dados: tabelas, registros e chaves", sub: "Banco de dados: conceitos, SGBD e transações" },
    ],
  },
  {
    slug: "matematica",
    title: "Matemática básica",
    pitch: "Frações, porcentagem, potências e equações: o que destrava matemática, raciocínio e matemática financeira.",
    needs: [{ area: "matematica" }, { area: "raciocinio" }, { area: "bancarios", subtopics: ["Matemática financeira bancária"] }],
    area: "matematica",
    lessons: [
      { n: 1, title: "Operações, expressões numéricas e ordem das operações", sub: "Operações e problemas com números" },
      { n: 8, title: "Divisibilidade, MDC e MMC", sub: "Operações e problemas com números" },
      { n: 2, title: "Frações e números decimais", sub: "Frações, decimais e porcentagem" },
      { n: 3, title: "Razão, proporção e regra de três", sub: "Razão, proporção e regra de três" },
      { n: 4, title: "Porcentagem e variação percentual", sub: "Frações, decimais e porcentagem" },
      { n: 5, title: "Potências, raízes e notação científica", sub: "Operações e problemas com números" },
      { n: 6, title: "Logaritmos sem medo", sub: "Funções" },
      { n: 7, title: "Equações do 1º e do 2º grau", sub: "Equações e sistemas" },
      { n: 9, title: "Sistemas de equações do 1º grau", sub: "Equações e sistemas" },
      { n: 10, title: "Funções: ler e interpretar gráficos", sub: "Funções" },
      { n: 11, title: "Juros simples e compostos: a ideia", sub: "Juros e matemática financeira" },
    ],
  },
  {
    slug: "estatistica",
    title: "Noções de estatística e probabilidade",
    pitch: "Média, gráficos e chance de acontecer: a porta de entrada para estatística, probabilidade e aprendizado de máquina.",
    needs: [
      { area: "matematica", subtopics: ["Estatística", "Probabilidade e análise combinatória"] },
      { area: "informatica", subtopics: ["Estatística e análise de dados", "Aprendizado de máquina, IA e processamento de linguagem natural"] },
    ],
    area: "matematica",
    lessons: [
      { n: 6, title: "População, amostra e tipos de variáveis", sub: "Estatística" },
      { n: 1, title: "Média, mediana e moda", sub: "Estatística" },
      { n: 2, title: "Leitura de tabelas e gráficos", sub: "Estatística" },
      { n: 3, title: "Dispersão: amplitude, variância e desvio padrão", sub: "Estatística" },
      { n: 4, title: "Contagem: princípio multiplicativo e combinações", sub: "Probabilidade e análise combinatória" },
      { n: 5, title: "Probabilidade: chance, eventos e complementar", sub: "Probabilidade e análise combinatória" },
      { n: 7, title: "Probabilidade condicional e eventos independentes", sub: "Probabilidade e análise combinatória" },
      { n: 8, title: "Correlação: quando duas variáveis andam juntas", sub: "Estatística" },
    ],
  },
  {
    slug: "ingles",
    title: "Inglês instrumental",
    pitch: "Estratégias para entender textos em inglês de prova, mesmo sem falar a língua.",
    needs: [{ area: "ingles" }],
    min: 1,
    area: "ingles",
    lessons: [
      { n: 1, title: "Estratégias de leitura: skimming, scanning e cognatos", sub: "Interpretação de texto em inglês" },
      { n: 2, title: "Falsos cognatos e vocabulário de tecnologia e finanças", sub: "Vocabulário" },
      { n: 5, title: "Grupos nominais: ler substantivos em sequência", sub: "Vocabulário" },
      { n: 6, title: "Prefixos e sufixos que ajudam a deduzir palavras", sub: "Vocabulário" },
      { n: 3, title: "Conectivos e referência no texto", sub: "Interpretação de texto em inglês" },
      { n: 4, title: "Tempos verbais para reconhecer na leitura", sub: "Gramática" },
    ],
  },
  {
    slug: "gramatica",
    title: "Gramática essencial",
    pitch: "As bases que aparecem em toda questão de português: classes, frase, concordância e pontuação.",
    needs: [{ area: "portugues" }],
    area: "portugues",
    lessons: [
      { n: 7, title: "Ortografia e acentuação: o essencial", sub: "Ortografia e acentuação" },
      { n: 1, title: "Classes de palavras", sub: "Classes de palavras" },
      { n: 2, title: "Frase, oração e período: sujeito, predicado e complementos", sub: "Sintaxe da oração e do período" },
      { n: 3, title: "Concordância verbal e nominal: o essencial", sub: "Concordância verbal e nominal" },
      { n: 4, title: "Regência e crase: o essencial", sub: "Regência e crase" },
      { n: 8, title: "Pronomes e colocação pronominal: o essencial", sub: "Pronomes e colocação pronominal" },
      { n: 5, title: "Pontuação: vírgula e outros sinais", sub: "Pontuação" },
      { n: 6, title: "Coesão e conectivos", sub: "Coesão e coerência" },
      { n: 9, title: "Interpretação de texto: tema, tese e argumentos", sub: "Leitura e interpretação de textos" },
    ],
  },
];

const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const lessonSlug = (course: string, n: number) => `base-${course}-${String(n).padStart(2, "0")}`;
export const courseOfSlug = (slug: string) => /^base-([a-z]+)-\d+$/.exec(slug)?.[1] ?? null;
export const courseBySlug = (slug: string) => BASE_COURSES.find((c) => c.slug === slug) ?? null;

/** Quais cursos um assunto do edital pede (pela matéria e assuntos de prova ligados a ele). */
export function coursesFor(area: string | null, subtopics: string[] | null): string[] {
  if (!area) return [];
  const subs = new Set((subtopics ?? []).map(fold));
  return BASE_COURSES.filter((c) => c.needs.some((n) => n.area === area && (!n.subtopics || n.subtopics.some((s) => subs.has(fold(s)))))).map(
    (c) => c.slug,
  );
}

/** Cursos necessários para um edital: os que têm pelo menos MIN_DEPENDENTES assuntos dependentes. */
export function coursesNeeded(topics: { area: string | null; subtopics: string[] | null }[]): string[] {
  const count = new Map<string, number>();
  for (const t of topics) for (const c of coursesFor(t.area, t.subtopics)) count.set(c, (count.get(c) ?? 0) + 1);
  return BASE_COURSES.filter((c) => (count.get(c.slug) ?? 0) >= (c.min ?? MIN_DEPENDENTES)).map((c) => c.slug);
}

/** Para o plano: de cada assunto do edital, as lições base (ids do aluno) que ele pede, na ordem de ensinar. */
export function requiresMap(
  rows: { id: string; isBase: boolean; slug: string | null; area: string | null; subtopics: string[] | null; sort: number }[],
) {
  const byCourse = new Map<string, string[]>();
  for (const r of rows
    .filter((r) => r.isBase && r.slug)
    .slice()
    .sort((a, b) => a.sort - b.sort)) {
    const c = courseOfSlug(r.slug!);
    if (c) byCourse.set(c, [...(byCourse.get(c) ?? []), r.id]);
  }
  const out = new Map<string, string[]>();
  for (const r of rows) {
    if (r.isBase) continue;
    const req = coursesFor(r.area, r.subtopics).flatMap((c) => byCourse.get(c) ?? []);
    if (req.length) out.set(r.id, req);
  }
  return out;
}
