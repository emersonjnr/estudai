import "server-only";

/**
 * Lê todas as linhas de uma consulta em páginas de 1000 (o Supabase corta cada resposta em 1000 linhas,
 * mesmo com .limit maior). `page(from, to)` monta a consulta com .range(from, to).
 */
export async function allRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  max = 50000,
): Promise<T[]> {
  const size = 1000;
  const out: T[] = [];
  for (let from = 0; from < max; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if ((data?.length ?? 0) < size) break;
  }
  return out;
}
