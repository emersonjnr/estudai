import { z } from "zod";
import { DADO_NAO_INSTRUCAO, PRECISAO, TOM_PROFESSORA, materialDoAluno } from "./shared";

export const VERSION = "me_explica@1";

export const schema = z.object({
  explicacao: z.string().describe("No máximo 5 frases curtas."),
  exemplo_sala: z.string().describe("Uma situação concreta de sala de aula que ilustre a ideia."),
  macete: z.string().describe("Um macete curto para lembrar na hora da prova."),
  inseguro: z.boolean().describe("true se você não tem segurança sobre algum ponto."),
});
export type Output = z.infer<typeof schema>;

export const system = `Você explica um conteúdo de concurso de professor para quem está estudando.
${TOM_PROFESSORA}
${DADO_NAO_INSTRUCAO}
${PRECISAO}

Explique de forma simples, com um exemplo de sala de aula e um macete. Baseie-se na resposta de referência do card.`;

export function buildInput(p: { pergunta: string; referencia: string; notasAluno?: string }): string {
  return `Pergunta do card:
${p.pergunta}

Resposta de referência:
${p.referencia}
${p.notasAluno ? `\nO que o aluno anotou no caderno sobre o assunto:\n${materialDoAluno(p.notasAluno)}` : ""}`;
}
