/**
 * Limpeza do texto das questões inéditas geradas pela IA (enunciado e explicação), antes de gravar.
 */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Gênero do substantivo da pergunta ("Qual conclusão…" → a; "Qual encaminhamento…" → o). */
const genero = (n: string) => (/(ção|são|dade|gem|a)$/i.test(n) ? "a" : "o");

/**
 * Conserta perguntas que terminavam em "…está (mais) de acordo com a referência?" e que a limpeza antiga deixou como
 * "Qual encaminhamento está mais?": vira "Qual encaminhamento está mais adequado?".
 */
export function consertarPerguntaCortada(s: string) {
  return s.replace(
    /\b([Qq]ual|[Qq]ue) (\p{L}+)((?: \p{L}+){0,3}) (está|é)( mais)?\?\s*$/u,
    (_, q, n, mid, v) => `${q} ${n}${mid} ${v} mais adequad${genero(n)}?`,
  );
}

/** Tira do enunciado as menções à "referência" (o aluno não a vê). */
export function limparEnunciado(s: string) {
  return cap(
    s
      .replace(/ (está|é)( mais)? (de acordo com|conforme|coerente com|compatível com|alinhad[oa] (com|à)) a referência\?/g, " $1 mais ADEQ?")
      .replace(
        /\b([Qq]ual|[Qq]ue) (\p{L}+)((?: \p{L}+){0,3}) (está|é) mais ADEQ\?/gu,
        (_, q, n, mid, v) => `${q} ${n}${mid} ${v} mais adequad${genero(n)}?`,
      )
      .replace(/ mais ADEQ\?/g, " mais adequada?")
      .replace(/Com base (exclusivamente )?nas (informações|regras|ideias) (da|apresentadas na) referência, (\w)/gi, (_, _a, _b, _c, l) =>
        l.toUpperCase(),
      )
      .replace(/(De acordo com a|Segundo a|Conforme a|Com base na|Considerando a) referência(?: sobre [^,]{1,60})?, (\w)/g, (_, _a, l) =>
        l.toUpperCase(),
      )
      .replace(/,? (de acordo com a|segundo a|conforme a|considerando a) referência,?/gi, "")
      .replace(/a referência recomenda/gi, "recomenda-se")
      .replace(/ (apresentad[ao]s?|descrit[ao]s?|indicad[ao]s?|mencionad[ao]s?|adotad[ao]s?) na referência/gi, "")
      .replace(/(\p{L}) na referência\b/gu, "$1")
      .replace(/ da referência\b/gi, ""),
  );
}

const ORD =
  /\b(primeir|segund|terceir|quart|últim)[oa]s?\b(?!\s+(série|etapa|infância|língua|lei|parte|fase|vez|ano|instância|pessoa|oração|sílaba|década|metade|letra|palavra|linha|parágrafo|mandato|consulta|conferência|período|semestre|bimestre|trimestre|dia|semana|mês|infancia))/i;
/**
 * Tira da explicação as frases que falam da "primeira/segunda alternativa" (as alternativas são embaralhadas depois, então a
 * ordem não bate) e troca "a referência" por "a fonte". Se sobrar quase nada, mantém a original.
 */
export function limparExplicacao(e: string) {
  const frases = e.split(/(?<=[.;])\s+/);
  const ficam = frases.filter((f) => !ORD.test(f));
  let out = ficam.join(" ").trim();
  out = out
    .replace(/\bna referência\b/gi, "na fonte")
    .replace(/\bda referência\b/gi, "da fonte")
    .replace(/\ba referência\b/gi, "a fonte")
    .replace(/\bA referência\b/g, "A fonte")
    .replace(/([.!?]\s+)a fonte\b/g, "$1A fonte");
  return out.length >= 40 ? out : e;
}

/** Questão de interpretação que cita "Texto 1/2" da referência sem trazer o trecho: o aluno não tem como responder. */
export const citaTextoAusente = (stem: string) => /\bTextos? (1|2|I|II)\b/.test(stem) && !/[“"].{40,}[”"]/.test(stem);
