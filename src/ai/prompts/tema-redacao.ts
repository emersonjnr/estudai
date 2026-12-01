import { z } from "zod";
import { PRECISAO } from "./shared";

export const VERSION = "tema_redacao@1";

export const schema = z.object({
  temas: z.array(
    z.object({
      titulo: z.string().describe("Tema em uma linha."),
      enunciado: z
        .string()
        .describe("Enunciado completo como na prova: texto(s) motivador(es) curto(s) e ORIGINAL(is) + a proposta, com o tipo de texto e as linhas."),
      dica: z.string().describe("Uma dica curta de como abordar (repertório, recorte, o que evitar)."),
    }),
  ),
});
export type Output = z.infer<typeof schema>;

export const system = `Você prepara temas de redação/discursiva para treino de concurso, no estilo da banca indicada.
${PRECISAO}

Regras:
- Temas plausíveis para ESTE concurso e ESTE cargo, variados entre si, sem repetir.
- Textos motivadores: curtos (até ~120 palavras cada), escritos por você (nada copiado de jornais, livros ou provas), sem números ou citações inventados atribuídos a pessoas ou instituições reais.
- O enunciado diz o tipo de texto pedido e a faixa de linhas, como a banca faz.
- Dissertativo-argumentativo (ex.: Cesgranrio/BB): temas de sociedade, tecnologia, trabalho, economia, sistema financeiro, cidadania — com 1 ou 2 textos motivadores e a proposta.
- Discursiva de professor (ex.: FGV/Seduc): situação de sala de aula ou pergunta sobre o componente e o Currículo Paulista, pedindo explicação fundamentada e proposta metodológica; sem texto motivador longo.`;

export function buildInput(p: {
  concurso: string;
  banca: string | null;
  tipo: string;
  linhas: [number, number];
  criterios: string[];
  n: number;
}): string {
  return [
    `Concurso e cargo: ${p.concurso}`,
    p.banca ? `Banca: ${p.banca}` : "",
    `Tipo: ${p.tipo}`,
    `Linhas: de ${p.linhas[0]} a ${p.linhas[1]}`,
    `Critérios de correção: ${p.criterios.join("; ")}`,
    `Quantos temas: ${p.n}`,
  ]
    .filter(Boolean)
    .join("\n");
}
