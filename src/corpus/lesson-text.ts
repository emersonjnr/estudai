import type * as aula from "@/ai/prompts/aula-guiada";

/** Aula guiada em texto corrido (referência para gerar cards e questões). */
export function lessonAsText(title: string, a: aula.Output): string {
  return [
    title,
    `Objetivo: ${a.objetivo}`,
    ...a.partes.map((x) => `## ${x.titulo}\n${x.texto}\nExemplo: ${x.exemplo}`),
    a.comoCai.length ? `Como cai: ${a.comoCai.map((c) => `${c.resumo} (${c.dica})`).join(" ")}` : "",
    `Pegadinhas: ${a.pegadinhas.join(" ")}`,
    `Resumo: ${a.resumoFinal.join(" ")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
