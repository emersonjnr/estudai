/**
 * Agrupa concursos do mesmo edital (cargos/componentes diferentes) num cartão só na escolha do concurso.
 * Convenção do título: "<edital> – <cargo ou componente>" (ex.: "SEDUC-SP 01/2026 – PEFM · Matemática").
 * Mesmo prefixo antes do primeiro " – " = mesmo edital. Concurso sozinho continua com o título inteiro.
 */
export interface ExamGroup<T> {
  key: string;
  /** Nome do edital (prefixo comum) ou o título inteiro, se o concurso está sozinho. */
  title: string;
  items: { exam: T; label: string }[];
}

const SEP = " – ";

export function splitTitle(title: string): { prefix: string; label: string } {
  const i = title.indexOf(SEP);
  return i < 0 ? { prefix: title, label: title } : { prefix: title.slice(0, i), label: title.slice(i + SEP.length) };
}

export function groupExams<T extends { id: string; title: string }>(exams: T[]): ExamGroup<T>[] {
  const order: string[] = [];
  const by = new Map<string, T[]>();
  for (const e of exams) {
    const { prefix } = splitTitle(e.title);
    if (!by.has(prefix)) {
      by.set(prefix, []);
      order.push(prefix);
    }
    by.get(prefix)!.push(e);
  }
  return order.map((prefix) => {
    const list = by.get(prefix)!;
    if (list.length === 1) return { key: list[0].id, title: list[0].title, items: [{ exam: list[0], label: list[0].title }] };
    const items = list.map((exam) => ({ exam, label: splitTitle(exam.title).label })).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
    return { key: `grupo:${prefix}`, title: prefix, items };
  });
}
