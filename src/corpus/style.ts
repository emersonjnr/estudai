/** Perfil de estilo de uma banca a partir das questões REAIS organizadas (só estatística; nenhum texto é copiado). */
const LABEL: Record<string, string> = {
  proposicoes: "proposições I a IV",
  incorreta: "assinale a INCORRETA/EXCETO",
  situacao_sala: "situação de sala de aula",
  lacuna_lei: "lacuna em trecho de lei",
  direta: "pergunta direta",
  outro: "outros formatos",
};

export const MIN_SAMPLE = 20;

/** "Em 48 questões reais: 35% proposições I a IV, 21% …" — ou null se a amostra for pequena demais. */
export function styleSummary(styles: (string | null)[]): string | null {
  const valid = styles.filter((s): s is string => !!s);
  if (valid.length < MIN_SAMPLE) return null;
  const count = new Map<string, number>();
  for (const s of valid) count.set(s, (count.get(s) ?? 0) + 1);
  const parts = [...count]
    .sort((a, b) => b[1] - a[1])
    .map(([s, n]) => `${Math.round((n / valid.length) * 100)}% ${LABEL[s] ?? s}`);
  return `Distribuição de formatos observada em ${valid.length} questões reais desta banca: ${parts.join(", ")}. Siga proporção parecida ao variar os estilos.`;
}
