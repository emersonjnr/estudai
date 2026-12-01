import type { Area } from "./areas";

/**
 * Assuntos das provas anteriores, por matéria (área). Lista FIXA para os nomes não variarem entre questões:
 * a IA escolhe um destes; nas áreas abertas (saúde, específicos) escreve "Disciplina – tema" curto.
 */
export const PAST_TOPICS: Partial<Record<Area, string[]>> = {
  portugues: [
    "Leitura e interpretação de textos",
    "Tipologia e gêneros textuais",
    "Coesão e coerência",
    "Sentido das palavras e figuras de linguagem",
    "Ortografia e acentuação",
    "Pontuação",
    "Classes de palavras",
    "Pronomes e colocação pronominal",
    "Verbos: tempos, modos e flexão",
    "Concordância verbal e nominal",
    "Regência e crase",
    "Sintaxe da oração e do período",
    "Reescrita e equivalência de frases",
    "Variação linguística",
    "Redação oficial",
  ],
  matematica: [
    "Operações e problemas com números",
    "Frações, decimais e porcentagem",
    "Razão, proporção e regra de três",
    "Juros e matemática financeira",
    "Equações e sistemas",
    "Funções",
    "Sequências e progressões",
    "Geometria plana",
    "Geometria espacial e medidas",
    "Estatística",
    "Probabilidade e análise combinatória",
  ],
  raciocinio: ["Lógica proposicional", "Sequências lógicas", "Problemas de associação e dedução", "Conjuntos", "Raciocínio espacial e figuras"],
  ingles: ["Interpretação de texto em inglês", "Vocabulário", "Gramática"],
  informatica: [
    "Windows e sistema operacional",
    "Linux",
    "Sistemas Android e iOS",
    "Editor de textos (Word/Writer)",
    "Planilhas (Excel/Calc)",
    "Apresentações (PowerPoint/Impress)",
    "Internet, navegadores e e-mail",
    "Segurança da informação",
    "Redes de computadores",
    "Hardware",
    // Banco de dados e programação divididos (2026-12): eram um assunto só e misturavam SGBD, modelagem, SQL, NoSQL, DW…
    "Banco de dados: conceitos, SGBD e transações",
    "Banco de dados: modelagem conceitual (entidade-relacionamento)",
    "Banco de dados: modelo relacional, normalização e SQL",
    "Banco de dados: NoSQL (MongoDB e outros)",
    "Data warehouse, BI e big data",
    "Lógica de programação e algoritmos",
    "Estruturas de dados, busca e ordenação",
    "Java",
    "Python",
    "JavaScript, TypeScript e desenvolvimento web",
    "Desenvolvimento mobile",
    "Outras linguagens de programação",
    "Engenharia de software",
    "Nuvem e infraestrutura",
    "DevOps e automação (Ansible, contêineres, CI/CD)",
    "Aprendizado de máquina, IA e processamento de linguagem natural",
    "Estatística e análise de dados",
  ],
  atualidades: [
    "Atualidades do Brasil e do mundo",
    "História do Brasil",
    "Geografia do Brasil",
    "História e geografia do município e do estado",
    "Cultura e sociedade",
    "Meio ambiente e sustentabilidade",
  ],
  legislacao: [
    "Constituição Federal",
    "Direito administrativo e servidores públicos",
    "Lei orgânica e estatuto do servidor municipal",
    "Ética no serviço público",
    "Licitações e contratos",
    "Improbidade e responsabilidade",
    "Acesso à informação e LGPD",
  ],
  educacao: [
    "LDB (Lei 9.394/96)",
    "BNCC e currículo",
    "ECA",
    "Educação especial e inclusiva",
    "Educação infantil",
    "Alfabetização e letramento",
    "Teorias da aprendizagem (Piaget, Vygotsky, Wallon)",
    "Paulo Freire e pedagogia crítica",
    "Didática e planejamento",
    "Avaliação da aprendizagem",
    "Gestão democrática e projeto pedagógico",
    "Diversidade, relações étnico-raciais e direitos humanos",
    "Metodologia de ensino das disciplinas",
    "Tecnologias na educação",
    "Legislação educacional (PNE, Fundeb, diretrizes)",
  ],
  bancarios: [
    "Sistema Financeiro Nacional",
    "Produtos e serviços bancários",
    "Mercado de capitais",
    "Prevenção à lavagem de dinheiro",
    "Vendas e atendimento",
    "Matemática financeira bancária",
  ],
};

const fold = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Nome canônico do assunto: o da lista quando a área tem lista (null se não bater); texto curto nas áreas abertas. */
export function canonSubtopic(area: Area, raw: string | null | undefined): string | null {
  const t = (raw ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  const list = PAST_TOPICS[area];
  if (!list) return t.slice(0, 70);
  const f = fold(t);
  return list.find((x) => fold(x) === f) ?? list.find((x) => fold(x).startsWith(f) || f.startsWith(fold(x))) ?? null;
}

/** Chave do assunto no filtro (?assunto=portugues|Regência e crase): o mesmo nome pode existir em duas matérias. */
export const subtopicKey = (area: string, subtopic: string) => `${area}|${subtopic}`;

/**
 * Uma questão por conteúdo: a mesma questão aparece em várias provas (ex.: a parte geral igual para 10 cargos).
 * Fica a da prova mais recente. A "prova completa" continua com todas as questões dela.
 */
export function uniqueByContent<T extends { content_key: string; source_exams: { year: number } | null }>(rows: T[]): T[] {
  const best = new Map<string, T>();
  for (const r of rows) {
    const cur = best.get(r.content_key);
    if (!cur || (r.source_exams?.year ?? 0) > (cur.source_exams?.year ?? 0)) best.set(r.content_key, r);
  }
  return [...best.values()];
}
