/**
 * Figuras das aulas: a IA só DESCREVE a figura (tipo, rótulos, ícones de uma lista fechada); quem desenha é o código
 * (src/components/lesson-figure.tsx). Assim o texto sai sempre certo e não há custo de imagem.
 */
export const FIGURE_TYPES = ["comparacao", "fluxo", "ciclo", "camadas", "hierarquia", "tabela", "codigo", "barras"] as const;
export type FigureType = (typeof FIGURE_TYPES)[number];

export const FIGURE_ICONS = [
  "nenhum",
  ..."Monitor Laptop Smartphone Tablet Server Cloud Database HardDrive Cpu MemoryStick Network Wifi Globe Lock LockOpen Key Shield ShieldAlert Bug User Users UserSearch Building2 Landmark Banknote CreditCard Wallet PiggyBank TrendingUp TrendingDown ChartColumn ChartPie Calculator Percent Sigma Code Terminal FileCode Braces GitBranch Repeat Workflow Layers Boxes Package Settings Wrench BookOpen GraduationCap School PenLine MessageSquare Mail Search Eye Clock Calendar Scale Gavel FileText ClipboardList CircleCheck CircleX TriangleAlert Lightbulb Heart Leaf Map Flag Bot Brain Sparkles Image Music Play ArrowRightLeft Link Filter ListOrdered Table Puzzle Target House Car ShoppingCart Truck Factory Phone Camera Printer Mouse Keyboard Headphones Baby Accessibility HandHeart Languages Book Palette Dumbbell Microscope FlaskConical Atom Handshake Store Receipt Coins Ruler Hourglass Infinity Shuffle Split Merge Send Inbox Archive Trash2 Download Upload RefreshCw Timer Megaphone Newspaper Vote Earth Mountain Sun Droplet Thermometer Zap Plug Battery Signal Router Fingerprint ScanFace EyeOff UserCheck UserX Glasses VenetianMask".split(
    " ",
  ),
] as const;
export type FigureIcon = (typeof FIGURE_ICONS)[number];

export interface FigureItem {
  rotulo: string;
  detalhe: string;
  icone: FigureIcon;
  sub: string[];
  valor: number | null;
}

export interface Figure {
  /** Índice da parte da aula (0 = primeira) onde a figura aparece. */
  parte: number;
  tipo: FigureType;
  titulo: string;
  itens: FigureItem[];
  colunas: string[];
  linhas: string[][];
  codigo: string;
  linguagem: string;
  /** Uma frase: o que olhar na figura. */
  legenda: string;
}

const cut = (s: unknown, n: number) => {
  const t = String(s ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};
const ICONS = new Set<string>(FIGURE_ICONS);

/** Quantos itens cada tipo aceita (abaixo do mínimo, a figura é descartada). */
const ITEMS: Record<FigureType, [number, number]> = {
  comparacao: [2, 3],
  fluxo: [3, 6],
  ciclo: [3, 6],
  camadas: [2, 7],
  hierarquia: [2, 5],
  tabela: [0, 0],
  codigo: [0, 0],
  barras: [2, 8],
};

/** Limpa e valida o que a IA devolveu. Figura que não fecha (pouco item, tabela vazia, código vazio) é descartada. */
export function sanitizeFigures(raw: unknown[], partCount: number): Figure[] {
  const out: Figure[] = [];
  const usedParts = new Set<number>();
  for (const r of raw as Record<string, unknown>[]) {
    const tipo = r.tipo as FigureType;
    const parte = Number(r.parte);
    if (!FIGURE_TYPES.includes(tipo) || !Number.isInteger(parte) || parte < 0 || parte >= partCount || usedParts.has(parte)) continue;
    const [min, max] = ITEMS[tipo];
    const itens: FigureItem[] = ((r.itens as Record<string, unknown>[]) ?? []).slice(0, max || 0).map((i) => ({
      rotulo: cut(i.rotulo, 48),
      detalhe: cut(i.detalhe, 110),
      icone: (ICONS.has(String(i.icone)) ? i.icone : "nenhum") as FigureIcon,
      sub: ((i.sub as string[]) ?? [])
        .map((x) => cut(x, 70))
        .filter(Boolean)
        .slice(0, 4),
      valor: Number.isFinite(Number(i.valor)) && i.valor !== null && i.valor !== "" ? Number(i.valor) : null,
    }));
    const valid = itens.filter((i) => i.rotulo);
    if (min && valid.length < min) continue;
    if (tipo === "barras" && valid.some((i) => i.valor == null || i.valor < 0)) continue;
    const colunas = ((r.colunas as string[]) ?? []).map((c) => cut(c, 40)).slice(0, 5);
    const linhas = ((r.linhas as string[][]) ?? [])
      .map((l) => (l ?? []).map((c) => cut(c, 80)).slice(0, colunas.length))
      .filter((l) => l.length === colunas.length && l.some(Boolean))
      .slice(0, 7);
    if (tipo === "tabela" && (colunas.length < 2 || linhas.length < 2)) continue;
    const codigo = String(r.codigo ?? "")
      .replace(/\t/g, "  ")
      .split("\n")
      .slice(0, 24)
      .join("\n")
      .trimEnd();
    if (tipo === "codigo" && codigo.split("\n").filter((l) => l.trim()).length < 2) continue;
    usedParts.add(parte);
    out.push({
      parte,
      tipo,
      titulo: cut(r.titulo, 80),
      itens: valid,
      colunas: tipo === "tabela" ? colunas : [],
      linhas: tipo === "tabela" ? linhas : [],
      codigo: tipo === "codigo" ? codigo : "",
      linguagem: tipo === "codigo" ? cut(r.linguagem, 20) : "",
      legenda: cut(r.legenda, 180),
    });
  }
  return out.slice(0, 3);
}
