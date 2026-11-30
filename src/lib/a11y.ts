/**
 * Preferências de acessibilidade, guardadas NO APARELHO (funcionam até antes do login).
 * Aplicadas como atributos no <html> por um script inline antes da primeira pintura (sem "piscar").
 *   data-tema="claro|escuro" (ausente = segue o sistema)  data-fonte="normal|grande|maior"  data-contraste="alto"  data-leitura="facil"  data-movimento="reduzido"
 */
export const A11Y_KEY = "acessibilidade-v1";

export type FontSize = "normal" | "grande" | "maior";
export type Theme = "sistema" | "claro" | "escuro";
export interface A11yPrefs {
  fonte: FontSize;
  contraste: boolean;
  leituraFacil: boolean;
  menosMovimento: boolean;
  vozVelocidade: number; // 0.7–1.3
  tema: Theme;
}

export const DEFAULT_PREFS: A11yPrefs = {
  fonte: "normal",
  contraste: false,
  leituraFacil: false,
  menosMovimento: false,
  vozVelocidade: 1,
  tema: "sistema",
};

/** Lê com segurança o que estiver salvo (versões antigas, lixo, campos faltando). */
export function parsePrefs(raw: string | null): A11yPrefs {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<A11yPrefs>) : {};
    return {
      fonte: v.fonte === "grande" || v.fonte === "maior" ? v.fonte : "normal",
      contraste: v.contraste === true,
      leituraFacil: v.leituraFacil === true,
      menosMovimento: v.menosMovimento === true,
      vozVelocidade: typeof v.vozVelocidade === "number" ? Math.min(1.3, Math.max(0.7, v.vozVelocidade)) : 1,
      tema: v.tema === "claro" || v.tema === "escuro" ? v.tema : "sistema",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Atributos que o <html> deve ter para estas preferências. */
export function prefsToAttrs(p: A11yPrefs): Record<string, string | null> {
  return {
    "data-fonte": p.fonte === "normal" ? null : p.fonte,
    "data-contraste": p.contraste ? "alto" : null,
    "data-leitura": p.leituraFacil ? "facil" : null,
    "data-movimento": p.menosMovimento ? "reduzido" : null,
    "data-tema": p.tema === "sistema" ? null : p.tema,
  };
}

/** Script inline (string) que aplica as preferências antes da pintura. Sem dependências. */
export const A11Y_INLINE_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_KEY)})||"{}"),h=document.documentElement;if(p.fonte==="grande"||p.fonte==="maior")h.setAttribute("data-fonte",p.fonte);if(p.contraste===true)h.setAttribute("data-contraste","alto");if(p.leituraFacil===true)h.setAttribute("data-leitura","facil");if(p.menosMovimento===true)h.setAttribute("data-movimento","reduzido");if(p.tema==="claro"||p.tema==="escuro")h.setAttribute("data-tema",p.tema)}catch(e){}})()`;
