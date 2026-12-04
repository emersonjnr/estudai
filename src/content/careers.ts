/**
 * Hub de carreiras. Liberar uma carreira = mudar `status` para "disponivel"
 * (e, no banco, careers.active = true — ver migração 0003). Slugs iguais aos da tabela `careers`.
 */
export type CareerStatus = "disponivel" | "em_desenvolvimento" | "em_breve";

export interface Career {
  slug: string;
  name: string;
  icon: string;
  /** Cargos/concursos de exemplo mostrados no card. */
  examples: string;
  region?: string;
  status: CareerStatus;
}

export const CAREERS: Career[] = [
  {
    slug: "educacao",
    name: "Professores",
    icon: "👩‍🏫",
    examples: "PEB I, Professor Adjunto I, Educação Infantil",
    region: "Baixada Santista",
    status: "disponivel",
  },
  {
    slug: "bancaria",
    name: "Bancários",
    icon: "🏦",
    examples: "Banco do Brasil – Escriturário (Agente Comercial e Agente de Tecnologia)",
    region: "Nacional",
    status: "disponivel",
  },
  {
    slug: "saude",
    name: "Saúde",
    icon: "🩺",
    examples: "Enfermagem, Técnico de Enfermagem, ACS",
    status: "em_breve",
  },
  {
    slug: "seguranca",
    name: "Guarda Municipal",
    icon: "🛡️",
    examples: "GCM das prefeituras da Baixada",
    status: "em_breve",
  },
  {
    slug: "administrativa",
    name: "Administrativo",
    icon: "🗂️",
    examples: "Agente Administrativo, Oficial de Escola",
    status: "em_breve",
  },
  {
    slug: "ti",
    name: "Tecnologia",
    icon: "💻",
    examples: "Analista e Técnico de TI",
    status: "em_breve",
  },
];

export const STATUS_LABEL: Record<CareerStatus, string> = {
  disponivel: "Disponível",
  em_desenvolvimento: "Em desenvolvimento",
  em_breve: "Em breve",
};
