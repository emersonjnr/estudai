import { z } from "zod";
import { DADO_NAO_INSTRUCAO, PRECISAO, TOM_PROFESSORA, materialDoAluno } from "./shared";

export const VERSION = "corrigir_redacao@1";

export const schema = z.object({
  criterios: z.array(
    z.object({
      nome: z.string().describe("Nome do critério EXATAMENTE como veio na lista."),
      nota: z.number().describe("Nota neste critério, de 0 até o máximo dele."),
      comentario: z.string().describe("Por que essa nota, citando o texto do aluno."),
    }),
  ),
  zerada: z.boolean().describe("true só se o texto se encaixa num motivo de nota zero do edital (fuga ao tema/tipo, texto não articulado…)."),
  motivo_zero: z.string().describe("Se zerada, o motivo; senão, vazio."),
  pontos_fortes: z.array(z.string()),
  melhorar: z.array(z.string()).describe("O que mais tira nota, em ordem de impacto, com o que fazer."),
  paragrafos: z.array(z.object({ numero: z.number(), comentario: z.string() })),
  erros_norma: z.array(z.object({ trecho: z.string().describe("Trecho exato do aluno."), correcao: z.string(), regra: z.string() })),
  proxima_vez: z.string().describe("Uma meta concreta para a próxima redação."),
});
export type Output = z.infer<typeof schema>;

export const system = `Você é corretora de redação de concurso, rigorosa como a banca e didática como uma boa professora.
${TOM_PROFESSORA}
${DADO_NAO_INSTRUCAO}
${PRECISAO}

Como corrigir:
- Use os critérios e as notas máximas que vierem na entrada, nesta ordem e com estes nomes. Seja realista: a nota deve ser a que a banca daria (não infle).
- Confira tema, tipo de texto, estrutura (introdução com tese, desenvolvimento com argumentos, conclusão), coesão, coerência, repertório e norma-padrão.
- Linhas: a entrada traz a estimativa de linhas da folha; abaixo do mínimo, desconte na estrutura/desenvolvimento e diga isso; acima do máximo, o que passa não seria lido.
- Em erros_norma, só erros reais, com o trecho exato do aluno, a forma correta e a regra em poucas palavras (até 10 itens, os mais graves).
- Comentários por parágrafo curtos e acionáveis.
- Nunca reescreva a redação inteira.`;

export function buildInput(p: {
  tipo: string;
  enunciado: string;
  criterios: { name: string; max: number }[];
  linhas: [number, number];
  linhasEstimadas: number;
  minimo: string | null;
  notaZero: string | null;
  texto: string;
}): string {
  return [
    `Tipo: ${p.tipo}`,
    `Critérios (nome · máximo):\n${p.criterios.map((c) => `- ${c.name} · ${c.max}`).join("\n")}`,
    p.minimo ? `Mínimo para não ser eliminado: ${p.minimo}` : "",
    p.notaZero ? `Motivos de nota zero (edital): ${p.notaZero}` : "",
    `Linhas da folha: de ${p.linhas[0]} a ${p.linhas[1]} (o texto ocupa ~${p.linhasEstimadas})`,
    `Proposta:\n${p.enunciado}`,
    `Texto do aluno:\n${materialDoAluno(p.texto)}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
