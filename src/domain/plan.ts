/**
 * Jornada: cronograma automático até a prova.
 *
 * Calculado a cada visita a partir do estado atual (assuntos estudados, carimbos de revisão, cards vencidos).
 * Por isso nada "atrasa" de verdade: o que não foi feito volta para o próximo dia com tempo livre.
 *
 * Regras:
 * - Cada dia tem um tempo (minutos por dia da semana, escolhido pelo aluno).
 * - Primeiro entram as revisões vencidas (24h, 7 dias, 30 dias depois da 1ª sessão do assunto), depois os
 *   flashcards de hoje, o simulado da semana (só na reta final) e, no tempo que sobra, assuntos novos.
 * - Assuntos novos seguem a ordem do edital dentro de cada parte; entre as partes, quem vale mais pontos na prova
 *   recebe mais tempo (rodízio ponderado). Se o tempo não dá, fica de fora o FINAL de cada parte, nunca o básico.
 * - Curso base em gotas: cada assunto do edital que depende de um curso traz UMA lição base curta (BASE_MINUTES) no
 *   mesmo dia, logo antes dele. Lição base não gera revisões de 24h/7d/30d (os cards automáticos dela fazem isso).
 * - Com menos de 8 h por semana, a redação vem a cada 2 semanas (senão ela come 1/5 do tempo).
 */
import { addDays, daysBetween } from "./study";
import { SECONDS_PER_CARD } from "./flash";

export type ActivityKind = "estudo" | "revisao" | "flashcards" | "simulado" | "redacao";
export type RevKey = "rev_24h" | "rev_7d" | "rev_30d";

export interface PlanPart {
  id: string;
  name: string;
  color: string;
  /** Pontos da parte na prova (questões × peso). Sem dado: 1. */
  points: number;
  /** Parte "Cursos base": suas lições entram logo antes do primeiro assunto que depende delas. */
  base?: boolean;
}

export interface PlanTopic {
  id: string;
  partId: string;
  title: string;
  priority: "alta" | "media" | "baixa" | null;
  /** Data da 1ª sessão (null = ainda não estudado). */
  firstSession: string | null;
  rev: Record<RevKey, boolean>;
  /** Lições base (ids de assuntos da parte base) que este assunto pede antes, na ordem. */
  requires?: string[];
}

export interface PlanInput {
  today: string;
  examDate: string | null;
  /** Minutos de estudo por dia da semana, domingo = 0. */
  weekMinutes: number[];
  parts: PlanPart[];
  /** Na ordem do edital. */
  topics: PlanTopic[];
  dueCards: number;
  /** Duração do simulado (a da prova). */
  mockMinutes: number;
  /** Sem data de prova: quantos dias planejar. */
  horizonDays?: number;
  /** Edital com redação/discursiva: uma por semana, com estes minutos. */
  essayMinutes?: number | null;
  /** 'peso' (padrão): reparte os dias pelo peso de cada parte. 'minha': uma parte de cada vez, na ordem de `parts`. */
  order?: "peso" | "minha";
}

export interface Activity {
  id: string;
  kind: ActivityKind;
  title: string;
  minutes: number;
  partId: string | null;
  topicId: string | null;
  rev?: RevKey;
  reason: string;
}

export interface PlanDay {
  date: string;
  capacity: number;
  minutes: number;
  activities: Activity[];
}

export interface Plan {
  days: PlanDay[];
  /** Fases (datas inclusivas). Reta final só existe com data de prova. */
  base: { start: string; end: string } | null;
  reta: { start: string; end: string } | null;
  /** Assuntos ainda não estudados. */
  pending: number;
  /** Desses, quantos cabem no plano. */
  included: number;
  /** Os que não cabem, por parte, na ordem do edital. */
  leftOut: PlanTopic[];
  weeklyMinutes: number;
  /** Último dia com assunto novo no plano (sem data de prova: quando o edital termina no ritmo atual). */
  endsBy: string | null;
}

/** Sem data de prova, o plano cresce até caber o edital inteiro (no máximo 1 ano). */
const OPEN_HORIZONS = [56, 112, 182, 273, 365];

export function buildPlan(input: PlanInput): Plan {
  const hasDate = !!input.examDate && daysBetween(input.today, input.examDate) > 0;
  if (hasDate || input.horizonDays) return planFor(input);
  let plan = planFor({ ...input, horizonDays: OPEN_HORIZONS[0] });
  for (const h of OPEN_HORIZONS.slice(1)) {
    if (!plan.leftOut.length) break;
    plan = planFor({ ...input, horizonDays: h });
  }
  return plan;
}

export const STUDY_MINUTES: Record<"alta" | "media" | "baixa", number> = { alta: 90, media: 60, baixa: 45 };
const REV_MINUTES: Record<RevKey, number> = { rev_24h: 20, rev_7d: 20, rev_30d: 15 };
/** Lição de curso base no plano: a aula guiada curta + checagem. */
export const BASE_MINUTES = 20;
/** Menor sessão de assunto novo: num dia com pouco tempo sobrando, o assunto encaixa numa sessão menor (nunca abaixo disto). */
export const MIN_STUDY = 30;
/** Abaixo disto (minutos por semana), redação a cada 2 semanas. */
export const ESSAY_BIWEEKLY_BELOW = 480;
const REV_DAYS: Record<RevKey, number> = { rev_24h: 1, rev_7d: 7, rev_30d: 30 };
const REV_LABEL: Record<RevKey, string> = { rev_24h: "24 horas", rev_7d: "7 dias", rev_30d: "30 dias" };
export const RETA_DAYS = 21;
export const DEFAULT_HORIZON = 56;

export const studyMinutes = (p: PlanTopic["priority"]) => STUDY_MINUTES[p ?? "media"];
export const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
/** Mesma conta da tela de Flashcards: ~9 s por card, mínimo de 5 min. */
export const flashcardMinutes = (due: number) => (due > 0 ? Math.max(5, Math.ceil((due * SECONDS_PER_CARD) / 60)) : 0);

/** Minutos por dia da semana a partir do perfil antigo (horas por dia + dias da semana). */
export function weekFromProfile(hoursPerDay: number | null, weekdays: number[] | null): number[] {
  const mins = Math.round((hoursPerDay ?? 2) * 60);
  const days = new Set(weekdays?.length ? weekdays : [1, 2, 3, 4, 5, 6]);
  return [0, 1, 2, 3, 4, 5, 6].map((d) => (days.has(d) ? mins : 0));
}

export function phases(today: string, examDate: string | null) {
  if (!examDate || daysBetween(today, examDate) <= 0) return { base: null, reta: null };
  const span = daysBetween(today, examDate);
  const retaLen = Math.min(RETA_DAYS, Math.max(1, Math.floor(span / 3)));
  const retaStart = addDays(examDate, -retaLen);
  const reta = { start: retaStart, end: addDays(examDate, -1) };
  const base = retaStart > today ? { start: today, end: addDays(retaStart, -1) } : null;
  return { base, reta };
}

function planFor(input: PlanInput): Plan {
  const { today, examDate, weekMinutes, parts, topics } = input;
  const last = examDate && daysBetween(today, examDate) > 0 ? addDays(examDate, -1) : addDays(today, (input.horizonDays ?? DEFAULT_HORIZON) - 1);
  const { base, reta } = phases(today, examDate);
  const partById = new Map(parts.map((p) => [p.id, p]));
  const partName = (id: string) => partById.get(id)?.name ?? "";

  // Revisões pendentes: data em que vencem (vencidas entram hoje).
  const revQueue: { due: string; topic: PlanTopic; key: RevKey }[] = [];
  const queueRevisions = (t: PlanTopic, studiedOn: string) => {
    for (const key of Object.keys(REV_DAYS) as RevKey[]) {
      if (t.rev[key]) continue;
      const due = addDays(studiedOn, REV_DAYS[key]);
      if (due <= last) revQueue.push({ due: due < today ? today : due, topic: t, key });
    }
  };
  const isBase = (id: string) => !!partById.get(id)?.base;
  for (const t of topics) if (t.firstSession && !isBase(t.partId)) queueRevisions(t, t.firstSession);

  // Fila de assuntos novos por parte (ordem do edital).
  const queues = new Map<string, PlanTopic[]>();
  for (const p of parts) queues.set(p.id, []);
  for (const t of topics) if (!t.firstSession) (queues.get(t.partId) ?? queues.set(t.partId, []).get(t.partId)!).push(t);
  const pending = topics.filter((t) => !t.firstSession).length;
  // Lição base → parte onde ela está.
  const baseHome = new Map(topics.filter((t) => partById.get(t.partId)?.base).map((t) => [t.id, t.partId]));
  const given = new Map<string, number>();
  const nextPart = (): string | null => {
    const p = nextEditalPart();
    // Sem assunto do edital pendente: as lições base que sobraram (nenhum assunto pendente pedia) vêm no fim.
    return p ?? parts.find((x) => x.base && queues.get(x.id)?.length)?.id ?? null;
  };
  const nextEditalPart = () => {
    if (input.order === "minha") return parts.find((p) => !p.base && queues.get(p.id)?.length)?.id ?? null;
    let best: string | null = null;
    let bestScore = Infinity;
    for (const [id, q] of queues) {
      if (!q.length || isBase(id)) continue;
      const pts = Math.max(partById.get(id)?.points ?? 1, 0.1);
      const score = (given.get(id) ?? 0) / pts;
      if (score < bestScore) {
        bestScore = score;
        best = id;
      }
    }
    return best;
  };

  // Semana da reta final → dia com mais tempo recebe o simulado.
  const mockDays = new Set<string>();
  if (reta) {
    for (let start = reta.start; start <= reta.end; start = addDays(start, 7)) {
      let bestDay: string | null = null;
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, i);
        if (d > reta.end) break;
        if (!bestDay || weekMinutes[weekday(d)] > weekMinutes[weekday(bestDay)]) bestDay = d;
      }
      if (bestDay && weekMinutes[weekday(bestDay)] > 0) mockDays.add(bestDay);
    }
  }

  // Redação: uma por semana (edital com redação), no dia com mais tempo que não seja o do simulado.
  const essayDays = new Set<string>();
  const essayEvery14 = weekMinutes.reduce((a, b) => a + Math.max(0, b), 0) < ESSAY_BIWEEKLY_BELOW;
  if (input.essayMinutes) {
    const step = essayEvery14 ? 14 : 7;
    for (let start = today; start <= last; start = addDays(start, step)) {
      const week = [...Array(7)].map((_, i) => addDays(start, i)).filter((d) => d <= last && weekMinutes[weekday(d)] > 0);
      const best = week.filter((d) => !mockDays.has(d)).sort((a, b) => weekMinutes[weekday(b)] - weekMinutes[weekday(a)] || a.localeCompare(b))[0];
      if (best) essayDays.add(best);
    }
  }

  // Assuntos do edital que já trouxeram a sua lição base (uma por assunto).
  const paired = new Set<string>();
  const days: PlanDay[] = [];
  let included = 0;
  for (let date = today; date <= last; date = addDays(date, 1)) {
    const capacity = Math.max(0, weekMinutes[weekday(date)] ?? 0);
    const day: PlanDay = { date, capacity, minutes: 0, activities: [] };
    days.push(day);
    if (capacity === 0) continue;
    const fits = (m: number) => day.minutes + m <= capacity || day.activities.length === 0;
    const push = (a: Activity) => {
      day.activities.push(a);
      day.minutes += a.minutes;
    };

    // 1) Revisões vencidas (as que não cabem continuam na fila para o dia seguinte).
    revQueue.sort((a, b) => a.due.localeCompare(b.due));
    for (let i = 0; i < revQueue.length;) {
      const r = revQueue[i];
      if (r.due > date) break;
      if (!fits(REV_MINUTES[r.key])) {
        i++;
        continue;
      }
      push({
        id: `rev:${r.topic.id}:${r.key}`,
        kind: "revisao",
        title: r.topic.title,
        minutes: REV_MINUTES[r.key],
        partId: r.topic.partId,
        topicId: r.topic.id,
        rev: r.key,
        reason: `Revisão de ${REV_LABEL[r.key]}: rever o assunto nesses intervalos é o que fixa na memória.`,
      });
      revQueue.splice(i, 1);
    }

    // 2) Flashcards vencidos (só hoje: no futuro depende das suas respostas).
    if (date === today && input.dueCards > 0) {
      push({
        id: "cards:hoje",
        kind: "flashcards",
        title: `${input.dueCards} ${input.dueCards === 1 ? "card vencido" : "cards vencidos"}`,
        minutes: flashcardMinutes(input.dueCards),
        partId: null,
        topicId: null,
        reason: "Cards que chegaram no dia da revisão. Feitos hoje, voltam bem mais tarde.",
      });
    }

    // 3) Simulado da semana (reta final).
    if (mockDays.has(date)) {
      push({
        id: `simulado:${date}`,
        kind: "simulado",
        title: "Simulado no formato da prova",
        minutes: input.mockMinutes,
        partId: null,
        topicId: null,
        reason: "Reta final: um simulado por semana, com o tempo e os pesos da prova, para treinar o ritmo.",
      });
    }

    // 4) Redação da semana.
    if (essayDays.has(date) && input.essayMinutes) {
      push({
        id: `redacao:${date}`,
        kind: "redacao",
        title: "Redação no tempo da prova",
        minutes: input.essayMinutes,
        partId: null,
        topicId: null,
        reason: essayEvery14
          ? "Uma redação a cada 2 semanas (com o seu tempo semanal, toda semana tiraria espaço demais dos assuntos), corrigida pelos critérios do edital."
          : "Uma redação por semana, corrigida pelos critérios do edital: é o que leva a nota até o mínimo.",
      });
    }

    // 4) Assuntos novos no tempo que sobra.
    for (;;) {
      let pid = nextPart();
      if (!pid) break;
      let t = queues.get(pid)![0];
      // Pré-requisito: a 1ª lição base ainda pendente que este assunto pede entra antes dele.
      const dependent = t;
      for (const rid of paired.has(t.id) ? [] : (t.requires ?? [])) {
        const bp = baseHome.get(rid);
        const bq = bp ? queues.get(bp) : undefined;
        const k = bq?.findIndex((x) => x.id === rid) ?? -1;
        if (bp && bq && k >= 0) {
          pid = bp;
          t = bq[k];
          break;
        }
      }
      const companion = t !== dependent;
      const room = capacity - day.minutes;
      // Se o assunto que ela prepara não cabe junto, a lição base entra sozinha (o assunto vem no próximo dia).
      const alone = companion && day.activities.length > 0 && room < BASE_MINUTES + MIN_STUDY;
      // Nunca passa do tempo do dia: num dia de 1h, o assunto de 90 min vira uma sessão de 1h (ou o que sobrar, se ≥ MIN_STUDY).
      let m = Math.min(isBase(pid) ? BASE_MINUTES : studyMinutes(t.priority), capacity);
      if (!isBase(pid) && m > room && room >= MIN_STUDY) m = room;
      if (!fits(m)) break;
      if (companion) paired.add(dependent.id);
      const q = queues.get(pid)!;
      q.splice(q.indexOf(t), 1);
      given.set(pid, (given.get(pid) ?? 0) + m);
      included++;
      const pts = partById.get(pid)?.points;
      push({
        id: `estudo:${t.id}`,
        kind: "estudo",
        title: t.title,
        minutes: m,
        partId: pid,
        topicId: t.id,
        reason: isBase(pid)
          ? `Curso base (aula curta): ${dependent !== t ? `prepara para “${dependent.title}”, que vem ${alone ? "no próximo dia de estudo" : "logo depois"}` : "fundamento que ajuda nos assuntos do edital"}. Já domina? Marque o curso como concluído em Cursos base.`
          : `Próximo assunto de ${partName(pid)} na ordem do edital${input.order === "minha" ? " (você escolheu estudar as partes na sua ordem)" : pts && pts > 1 ? ` (a parte vale ${pts} pontos, por isso aparece mais)` : ""}${t.priority === "alta" ? ". Prioridade alta" : ""}. Começa com o primeiro contato (10–15 min de teoria rápida) e segue no Método Reverso: questões, análise dos erros e micro-resumo.`,
      });
      if (!isBase(pid)) queueRevisions(t, date);
      if (alone) break;
    }
  }

  const leftOut = [...queues.values()].flat();
  const weeklyMinutes = weekMinutes.reduce((a, b) => a + Math.max(0, b), 0);
  const studyDays = days.filter((d) => d.activities.some((a) => a.kind === "estudo"));
  return { days, base, reta, pending, included, leftOut, weeklyMinutes, endsBy: studyDays.at(-1)?.date ?? null };
}

/** "2h05min", "45min", "3h". */
export function fmtMinutes(m: number): string {
  const h = Math.floor(m / 60);
  const r = Math.round(m % 60);
  if (!h) return `${r}min`;
  return r ? `${h}h${String(r).padStart(2, "0")}min` : `${h}h`;
}
