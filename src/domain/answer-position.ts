/**
 * A IA escreve a alternativa correta e as distratoras; a POSIÇÃO da correta
 * é sorteada aqui, no código (diretriz de IA nº 3 do CLAUDE.md).
 * Também evita a mesma letra muitas vezes seguidas num bloco.
 */
export type Rng = () => number;

export interface PlacedQuestion {
  options: string[];
  correctIndex: number;
}

export function placeCorrect(correct: string, distractors: string[], rng: Rng = Math.random): PlacedQuestion {
  const n = distractors.length + 1;
  const correctIndex = Math.floor(rng() * n);
  const shuffled = shuffle([...distractors], rng);
  shuffled.splice(correctIndex, 0, correct);
  return { options: shuffled, correctIndex };
}

/**
 * Posiciona um bloco inteiro equilibrando as letras: cada letra aparece
 * floor(k/n) ou ceil(k/n) vezes, em ordem embaralhada; em bloco pequeno, as letras saem de todas as n.
 */
export function placeBlock(items: { correct: string; distractors: string[] }[], rng: Rng = Math.random): PlacedQuestion[] {
  if (items.length === 0) return [];
  const n = items[0].distractors.length + 1;
  if (items.some((i) => i.distractors.length + 1 !== n)) {
    throw new Error("Todas as questões do bloco precisam ter o mesmo nº de alternativas.");
  }
  // Rodadas de todas as letras embaralhadas: num bloco menor que n (ex.: 3 questões, 5 alternativas) as letras
  // vêm sorteadas entre TODAS (antes saíam só A, B e C); num bloco grande, cada letra aparece floor/ceil(k/n) vezes.
  const letters: number[] = [];
  while (letters.length < items.length)
    letters.push(
      ...shuffle(
        Array.from({ length: n }, (_, i) => i),
        rng,
      ),
    );
  letters.length = items.length;
  shuffle(letters, rng);
  return items.map((it, i) => {
    const options = shuffle([...it.distractors], rng);
    options.splice(letters[i], 0, it.correct);
    return { options, correctIndex: letters[i] };
  });
}

function shuffle<T>(a: T[], rng: Rng): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
