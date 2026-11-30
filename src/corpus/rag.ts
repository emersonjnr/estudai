import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * RAG por busca de texto (Postgres, português, sem custo): questões REAIS aprovadas parecidas com um assunto.
 * Servem de modelo de estilo/dificuldade na geração de questões e de "como já caiu" na aula guiada.
 * Só para uso no servidor/scripts com a chave secreta (source_* é fechado ao aluno).
 */
export interface RealQuestion {
  id: string;
  stem: string;
  options: string[];
  correctIndex: number;
  board: string | null;
  year: number | null;
  cargo: string | null;
  area: string | null;
}

const LETTERS = "ABCDE";

/** Palavras do título do assunto que ajudam a buscar (sem números de artigo e pontuação). */
export function ragQuery(title: string, extra = ""): string {
  return `${title} ${extra}`
    .replace(/\b(art|arts|inciso|lei|n[º°o]?)\b\.?/gi, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

export async function similarRealQuestions(
  db: SupabaseClient,
  p: { query: string; board?: string | null; area?: string | null; limit?: number },
): Promise<RealQuestion[]> {
  const limit = p.limit ?? 4;
  const { data, error } = await db.rpc("similar_source_questions", {
    p_query: p.query,
    p_board: p.board ?? null,
    p_area: p.area ?? null,
    p_limit: Math.min(20, limit * 3),
  });
  if (error || !data) return [];
  // Provas repetidas (mesma questão em versões/anos diferentes): fica uma.
  const seen = new Set<string>();
  const out: RealQuestion[] = [];
  for (const r of data as {
    id: string;
    stem: string;
    options: string[];
    correct_index: number;
    board: string | null;
    year: number | null;
    cargo: string | null;
    area: string | null;
  }[]) {
    const key = r.stem.replace(/\s+/g, " ").slice(0, 140).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: r.id,
      stem: r.stem,
      options: r.options,
      correctIndex: r.correct_index,
      board: r.board,
      year: r.year,
      cargo: r.cargo,
      area: r.area,
    });
    if (out.length >= limit) break;
  }
  return out;
}

/** Questões reais em texto para o prompt (enunciado encurtado, alternativas e gabarito oficial). */
export function asExamples(list: RealQuestion[], maxStem = 900): string {
  return list
    .map((q, i) => {
      const stem = q.stem.length > maxStem ? `${q.stem.slice(0, maxStem)}…` : q.stem;
      const src = [q.board, q.year, q.cargo].filter(Boolean).join(" · ");
      return `Questão real ${i + 1} (${src}):\n${stem}\n${q.options.map((o, k) => `${LETTERS[k]}) ${o}`).join("\n")}\nGabarito oficial: ${LETTERS[q.correctIndex]}`;
    })
    .join("\n\n");
}
