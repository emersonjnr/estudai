/**
 * Revisão espaçada (FSRS via ts-fsrs) com os 3 botões do protótipo.
 * Errei → Again · Quase → Hard · Acertei → Good  (ADR 003)
 *
 * O estado do card é o objeto da biblioteca, guardado como jsonb em `cards.srs`.
 * Ao ler do banco, as datas voltam como string: `reviveCard` reconverte.
 */
import { DefaultScheduler, Rating } from "ts-fsrs";

export type Grade = "errei" | "quase" | "acertei";

const GRADE_TO_RATING = {
  errei: Rating.Again,
  quase: Rating.Hard,
  acertei: Rating.Good,
} as const;

const makeScheduler = () => DefaultScheduler({ version: "FSRS-7", desiredRetention: 0.9, enableFuzz: false });
type Scheduler = Awaited<ReturnType<typeof makeScheduler>>;
/** Card no formato que review() aceita (FSRS-7: inclui stabilityFast). */
export type SrsCard = Parameters<Scheduler["review"]>[0]["card"];

let schedulerPromise: Promise<Scheduler> | null = null;
function getScheduler(): Promise<Scheduler> {
  schedulerPromise ??= makeScheduler();
  return schedulerPromise;
}

const DATE_FIELDS = ["dueAt", "lastReviewAt"] as const;

/** Converte o JSON vindo do banco de volta para o formato da biblioteca. */
export function reviveCard(json: unknown): SrsCard {
  const obj = { ...(json as Record<string, unknown>) };
  for (const k of DATE_FIELDS) {
    const v = obj[k];
    if (typeof v === "string") obj[k] = new Date(v);
  }
  return obj as SrsCard;
}

export interface ReviewOutcome {
  /** Estado para salvar em `cards.srs`. */
  srs: ReturnType<Scheduler["review"]>["card"];
  /** Próxima revisão, para salvar em `cards.due`. */
  due: Date;
  /** "Nível" de 0 a 5 mostrado na interface (bolinhas do protótipo). */
  level: number;
  /** Errou: o card volta no fim da sessão de hoje (comportamento do protótipo). */
  repeatToday: boolean;
}

export async function reviewCard(
  stored: unknown | null,
  grade: Grade,
  now: Date = new Date(),
): Promise<ReviewOutcome> {
  const scheduler = await getScheduler();
  const card: SrsCard = stored ? reviveCard(stored) : (scheduler.newCard({ now }) as SrsCard);
  const { card: next } = scheduler.review({ card, grade: GRADE_TO_RATING[grade], now });
  return {
    srs: next,
    due: next.dueAt,
    level: levelFromStability(next.stability),
    repeatToday: grade === "errei",
  };
}

/** Mapeia a estabilidade (dias) para as 5 bolinhas da interface. */
export function levelFromStability(stability: number): number {
  const thresholds = [1, 3, 7, 21, 60]; // dias
  return thresholds.filter((t) => stability >= t).length;
}
