import { z } from "zod";
import { FIGURE_ICONS, FIGURE_TYPES } from "@/domain/figure";
import { PRECISAO } from "./shared";

export const VERSION = "ilustrar_aula@1";

export const schema = z.object({
  figuras: z.array(
    z.object({
      parte: z.number().describe("Índice da parte da aula (0 = primeira)."),
      tipo: z.enum(FIGURE_TYPES),
      titulo: z.string(),
      itens: z.array(
        z.object({
          rotulo: z.string().describe("Curto: até ~40 caracteres."),
          detalhe: z.string().describe("Uma linha curta (até ~100 caracteres) ou vazio."),
          icone: z.enum(FIGURE_ICONS),
          sub: z.array(z.string()).describe("Até 4 tópicos curtos (comparação/hierarquia); senão vazio."),
          valor: z.number().nullable().describe("Só em 'barras': o número (tirado da aula). Senão null."),
        }),
      ),
      colunas: z.array(z.string()).describe("Só em 'tabela' (2 a 5). Senão vazio."),
      linhas: z.array(z.array(z.string())).describe("Só em 'tabela' (2 a 7 linhas, mesmo nº de colunas). Senão vazio."),
      codigo: z.string().describe("Só em 'codigo': trecho curto (até ~15 linhas). Senão vazio."),
      linguagem: z.string().describe("Só em 'codigo' (ex.: Java, Python, pseudocódigo, SQL). Senão vazio."),
      legenda: z.string().describe("Uma frase: o que a pessoa deve perceber olhando a figura."),
    }),
  ),
});
export type Output = z.infer<typeof schema>;

export const system = `Você é designer instrucional. Recebe uma aula (em partes) e decide ONDE uma figura simples ajudaria quem está começando a entender, e descreve essa figura num formato fixo — quem desenha é o sistema.
${PRECISAO}

Tipos de figura:
- comparacao (2–3 itens): conceitos que se confundem lado a lado (ex.: desktop × notebook; "agente" × "a gente"; supervisionado × não supervisionado). Cada item com ícone, rótulo, uma linha de detalhe e até 4 tópicos em "sub".
- fluxo (3–6 passos em ordem): processos e etapas (ex.: requisição HTTP, colocação → ocultação → integração).
- ciclo (3–6 passos que se repetem): ciclos (ex.: PDCA, ciclo de vida, laço de repetição).
- camadas (2–7, de cima para baixo): pilhas e níveis (ex.: hierarquia de memória, camadas de rede).
- hierarquia (raiz = 1º item; 2–5 itens no total, os filhos com até 4 "sub"): classificações (ex.: tipos de aprendizado de máquina, classes de palavras).
- tabela (2–5 colunas, 2–7 linhas): diferenças em vários critérios, teste de mesa (valores das variáveis passo a passo).
- codigo (trecho curto): só quando o exemplo da aula tem código/pseudocódigo; copie ou encurte sem mudar o sentido.
- barras (2–8 itens com "valor"): SÓ com números que estão na própria aula.

Regras:
- De 0 a 3 figuras por aula, no máximo 1 por parte. Só onde a figura realmente facilita (comparação que confunde, processo, estrutura, classificação). Se a aula é toda de regras textuais sem estrutura visual, devolva figuras vazio.
- Rótulos curtos, em português, fiéis à aula. Nada de dado inventado.
- Ícones: escolha da lista o que melhor representa cada item (ex.: Monitor = desktop, Laptop = notebook, VenetianMask = espião/agente secreto, Users = um grupo de pessoas, Database = banco de dados). Sem ícone adequado: "nenhum".
- Campos que não se aplicam ao tipo: vazio ([] ou "" ou null).`;

export function buildInput(p: { assunto: string; partes: { titulo: string; texto: string; exemplo: string }[] }): string {
  return [
    `Assunto: ${p.assunto}`,
    ...p.partes.map(
      (x, i) => `## Parte ${i}: ${x.titulo}\n${x.texto.slice(0, 2500)}${x.exemplo.trim() ? `\nExemplo:\n${x.exemplo.slice(0, 1200)}` : ""}`,
    ),
  ].join("\n\n");
}
