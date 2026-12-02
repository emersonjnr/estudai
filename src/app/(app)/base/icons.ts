import { Calculator, ChartColumn, Code, Cpu, Languages, SpellCheck, type LucideIcon } from "lucide-react";

export const COURSE_ICON: Record<string, LucideIcon> = {
  logica: Code,
  computacao: Cpu,
  matematica: Calculator,
  estatistica: ChartColumn,
  ingles: Languages,
  gramatica: SpellCheck,
};

/** Arte do cartão (mesmo degradê escuro dos cartões da Central). */
export const COURSE_ART: Record<string, string> = {
  logica: "from-[#14305a] to-[#0b1626]",
  computacao: "from-[#3b2a7a] to-[#130f2a]",
  matematica: "from-[#0f5a45] to-[#0b1f1c]",
  estatistica: "from-[#7a4a0c] to-[#22160a]",
  ingles: "from-[#1d4f6e] to-[#0b1a26]",
  gramatica: "from-[#6e1d4f] to-[#260b1a]",
};
