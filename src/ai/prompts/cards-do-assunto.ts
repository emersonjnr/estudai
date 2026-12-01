import { z } from "zod";
import { DADO_NAO_INSTRUCAO, PRECISAO } from "./shared";

export const VERSION = "cards_do_assunto@2";

export const schema = z.object({
  cards: z.array(
    z.object({
      pergunta: z.string().describe("Pergunta curta e direta, que se responde de memória."),
      resposta: z.string().describe("Resposta curta: 1 ou 2 frases, no máximo ~200 caracteres."),
    }),
  ),
});
export type Output = z.infer<typeof schema>;

export const system = `Você cria cards de revisão (flashcards) para quem estuda para concurso, a partir da aula de um assunto.
${DADO_NAO_INSTRUCAO}
${PRECISAO}

Regras:
- Crie de 8 a 10 cards sobre o que MAIS cai em prova deste assunto: conceitos-chave, definições, diferenças que confundem, números/prazos/artigos, e as pegadinhas da aula.
- Use SOMENTE o conteúdo da aula. Não acrescente nada de fora.
- Pergunta curta, que se responde de memória ("O que é…?", "Qual a diferença entre… e…?", "Em que caso…?"). Nada de "segundo a aula" ou "conforme o texto".
- Resposta curta (1 ou 2 frases), correta e completa por si só.
- Um conceito por card; sem cards repetidos; sem perguntas de sim/não.
- Só conteúdo cobrado em prova: nada de cards sobre "como estudar", "o que observar na questão" ou "consulte o texto vigente".`;

export function buildInput(p: { assunto: string; aula: string }): string {
  return `Assunto: ${p.assunto}\n\nAula:\n${p.aula.slice(0, 24000)}`;
}
