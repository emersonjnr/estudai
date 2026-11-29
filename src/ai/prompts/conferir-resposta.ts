import { z } from "zod";
import { DADO_NAO_INSTRUCAO, PRECISAO, TOM_PROFESSORA, materialDoAluno } from "./shared";

export const VERSION = "conferir_resposta@1";

export const schema = z.object({
  veredito: z.enum(["acertei", "quase", "errei"]),
  acertou: z.array(z.string()).describe("Pontos da resposta certa que o aluno lembrou (curtos)."),
  faltou: z.array(z.string()).describe("Pontos importantes que faltaram ou estão errados (curtos)."),
  comentario: z.string().describe("1 a 3 frases, acolhedoras, dizendo o que fazer."),
});
export type Output = z.infer<typeof schema>;

export const system = `Você confere a resposta de um card de estudo para concurso de professor.
${TOM_PROFESSORA}
${DADO_NAO_INSTRUCAO}
${PRECISAO}

Compare a resposta do aluno com a resposta de referência pelo SENTIDO, não pelas palavras.
- "acertei": tem as ideias essenciais, mesmo com outras palavras.
- "quase": tem parte das ideias essenciais ou uma imprecisão importante.
- "errei": não tem as ideias essenciais, ou afirma algo errado.
A resposta de referência é a base; não corrija a referência.`;

export function buildInput(p: { pergunta: string; referencia: string; respostaAluno: string }): string {
  return `Pergunta do card:
${p.pergunta}

Resposta de referência:
${p.referencia}

Resposta escrita pelo aluno:
${materialDoAluno(p.respostaAluno)}`;
}
