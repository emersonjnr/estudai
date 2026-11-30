/**
 * Divide o texto de uma prova em pedaços que respeitam o limite por minuto do modelo grátis,
 * cortando no começo de uma questão ("12." "12)" "12 –" no início da linha) para não partir enunciados.
 */
export const MAX_CHUNK = 6000;

export function chunkExamText(text: string, max = MAX_CHUNK): string[] {
  const clean = text
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  if (!clean) return [];
  // Pontos de corte: início de linha com número de questão.
  const starts = [0, ...[...clean.matchAll(/\n(?=\s*\d{1,3}\s*[.)–-]\s)/g)].map((m) => m.index! + 1)];
  const pieces: string[] = [];
  for (let i = 0; i < starts.length; i++) pieces.push(clean.slice(starts[i], starts[i + 1] ?? clean.length));

  const chunks: string[] = [];
  let cur = "";
  for (const p of pieces) {
    if (cur && cur.length + p.length > max) {
      chunks.push(cur);
      cur = "";
    }
    // Uma questão maior que o limite (texto-base longo) vai sozinha, cortada no limite.
    if (p.length > max) {
      for (let k = 0; k < p.length; k += max) chunks.push(p.slice(k, k + max));
      continue;
    }
    cur += p;
  }
  if (cur.trim()) chunks.push(cur);
  return chunks;
}

/** PDF sem texto embutido (escaneado/imagem): precisa de leitura por imagem (paga). */
export const looksScanned = (text: string, pages: number) => text.replace(/\s+/g, "").length < Math.max(500, pages * 150);
