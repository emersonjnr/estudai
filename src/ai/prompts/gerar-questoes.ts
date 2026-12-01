import { z } from "zod";
import { PRECISAO } from "./shared";

export const VERSION = "gerar_questoes@4";

export const ESTILOS = ["proposicoes", "incorreta", "situacao_sala", "lacuna_lei", "direta"] as const;
export type Estilo = (typeof ESTILOS)[number];

export const schema = z.object({
  questoes: z.array(
    z.object({
      estilo: z.enum(ESTILOS),
      enunciado: z.string(),
      correta: z.string().describe("Texto da alternativa correta, SEM letra."),
      distratores: z.array(z.string()).describe("Alternativas erradas, SEM letra, plausíveis e do mesmo tamanho da correta."),
      explicacao: z.string().describe("Por que a correta está certa e onde está a pegadinha de cada distrator."),
      trecho_da_fonte: z
        .string()
        .describe("Frase da referência que sustenta o gabarito, COPIADA LETRA POR LETRA (sem resumir, sem trocar palavras)."),
      confianca: z.enum(["alta", "media", "baixa"]),
    }),
  ),
  avisos: z.array(z.string()).describe("Dúvidas sobre a referência ou partes que não deu para cobrir com segurança."),
});
export type Output = z.infer<typeof schema>;

export interface PerfilBanca {
  nome: string;
  alternativas: number;
  caracteristicas: string[];
}

export const IBAM: PerfilBanca = {
  nome: "IBAM",
  alternativas: 4,
  caracteristicas: [
    "enunciados longos que citam autor e ano da obra",
    "proposições I a IV com alternativas do tipo 'apenas I e III' ou 'quantas estão corretas'",
    "comandos 'assinale a INCORRETA' / 'EXCETO' em caixa alta",
    "situações de sala de aula com uma professora fictícia",
    "lacunas em trechos de lei",
    "alternativas longas e parecidas entre si",
  ],
};

export function buildSystem(banca: PerfilBanca): string {
  return `Você elabora questões INÉDITAS para concursos de professor, imitando o estilo da banca ${banca.nome}.
${PRECISAO}

Estilo da banca ${banca.nome}:
${banca.caracteristicas.map((c) => `- ${c}`).join("\n")}

Regras:
- Cada questão tem exatamente ${banca.alternativas} alternativas: 1 correta + ${banca.alternativas - 1} distratores.
- Use SOMENTE a referência fornecida como fonte. O gabarito precisa estar sustentado por um trecho literal dela (campo trecho_da_fonte).
- trecho_da_fonte: copie a frase da referência EXATAMENTE como está, letra por letra, sem parafrasear. Pode cortar pedaços com "...", mas cada pedaço tem de ser cópia exata. Uma checagem automática compara e descarta a questão se não bater.
- Linhas entre colchetes no topo da referência (ex.: [RASCUNHO…], [LEGISLAÇÃO…]) e as linhas "Fonte:"/"Consultado em:" são anotações internas: nunca as use como conteúdo.
- Nunca use "todas as anteriores", "nenhuma das anteriores" ou alternativas absurdas.
- Distratores plausíveis: confusões reais que alunos fazem (troca de conceito, de autor, de etapa, de artigo).
- Em "proposicoes", o enunciado traz I a IV e as alternativas são combinações (ex.: "Apenas I e III."). Exatamente uma combinação é correta.
- Em "incorreta", o comando pede a alternativa INCORRETA; o campo "correta" é a alternativa INCORRETA (a que responde ao comando).
- Não escreva letras (A, B…) nas alternativas: a posição é sorteada depois. Pelo mesmo motivo, na explicação nunca fale "a primeira/segunda alternativa" ou "o primeiro distrator": cite o conteúdo da alternativa.
- O aluno NÃO vê a referência: nunca escreva "de acordo com a referência", "segundo o texto de referência" nem cite "Texto 1"/"Texto 2" da referência. Cite a fonte pelo nome (a lei, a resolução, o autor) ou não cite. Questão de interpretação precisa trazer no enunciado o trecho que será interpretado.
- Não reproduza trechos longos de livros; trabalhe com as ideias-chave.
- Se a referência não permitir uma questão segura, não invente: explique em "avisos" e marque confianca "baixa".`;
}

export function buildInput(p: { topico: string; referencia: string; estilos: Estilo[]; exemplos?: string }): string {
  return `Tópico: ${p.topico}

Referência (única fonte permitida):
<referencia>
${p.referencia}
</referencia>
${
  p.exemplos
    ? `
Questões reais de provas anteriores, SÓ como modelo de formato, tamanho e dificuldade (não copie, não tire fatos delas; os fatos vêm só da referência):
<exemplos>
${p.exemplos.replaceAll("</exemplos>", "")}
</exemplos>
`
    : ""
}
Gere ${p.estilos.length} questão(ões), uma de cada estilo, nesta ordem: ${p.estilos.join(", ")}.`;
}
