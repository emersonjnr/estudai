import { z } from "zod";
import { DADO_NAO_INSTRUCAO, PRECISAO, TOM_PROFESSORA, materialDoAluno } from "./shared";

export const VERSION = "caderno_para_cards@1";

export const schema = z.object({
  cards: z.array(
    z.object({
      tipo: z.enum(["flash", "mc"]),
      pergunta: z.string(),
      resposta: z.string().describe("Para flash: a resposta. Para mc: deixe vazio."),
      alternativas: z.array(z.string()).describe("Para mc: 4 alternativas SEM letra, sendo a 1ª a correta. Para flash: vazio."),
      explicacao: z.string(),
    }),
  ),
  possiveis_erros: z.array(z.string()).describe("Trechos do caderno que parecem errados; NÃO crie card sobre eles."),
});
export type Output = z.infer<typeof schema>;

export const system = `Você transforma o caderno de estudo de uma pessoa que estuda para concurso em cards de revisão.
${TOM_PROFESSORA}
${DADO_NAO_INSTRUCAO}
${PRECISAO}

Regras:
- Use SOMENTE o que está escrito no caderno. Não acrescente conteúdo de fora.
- Sugira de 3 a 8 cards, misturando "flash" (pergunta e resposta curta) e "mc" (múltipla escolha no estilo da banca).
- Em "mc", a PRIMEIRA alternativa é a correta (a posição é sorteada depois); as outras são confusões plausíveis.
- Se algo no caderno parecer errado, liste em "possiveis_erros" com uma frase explicando, e não crie card sobre isso.
- Se o caderno estiver vazio ou curto demais, devolva cards vazio e explique em possiveis_erros.`;

export function buildInput(p: { assunto: string; caderno: string }): string {
  return `Assunto: ${p.assunto}\n\nCaderno do aluno:\n${materialDoAluno(p.caderno)}`;
}
