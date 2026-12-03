import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  LayoutGrid,
  Layers,
  PenLine,
  RotateCcw,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { getJourney } from "@/lib/data/journey";
import { fmtMinutes, weekday, type Activity, type ActivityKind, type PlanDay } from "@/domain/plan";
import { addDays } from "@/domain/study";
import { greetingName } from "@/domain/names";
import { PageHero } from "@/components/page-hero";
import { Countdown } from "@/components/countdown";
import { Ring } from "@/components/ring";
import { ActivityActions, ShortfallNote } from "./journey-ui";
import { ExamDateForm } from "@/components/exam-date-form";

export const metadata: Metadata = { title: "Jornada" };

export default function JornadaPage({ searchParams }: PageProps<"/jornada">) {
  return (
    <Suspense fallback={<p className="text-muted">Montando o seu cronograma…</p>}>
      <Jornada searchParams={searchParams} />
    </Suspense>
  );
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { ...o, timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
const short = (iso: string) => fmt(iso, { day: "2-digit", month: "short" }).replace(".", "");
const KIND: Record<ActivityKind, { icon: LucideIcon; label: string; tint: string }> = {
  estudo: { icon: BookOpen, label: "1º contato + Método Reverso", tint: "bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] text-ink" },
  revisao: { icon: RotateCcw, label: "Revisão", tint: "bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-good" },
  flashcards: { icon: Layers, label: "Flashcards", tint: "bg-[color-mix(in_srgb,var(--marker)_25%,transparent)]" },
  simulado: { icon: ClipboardCheck, label: "Simulado", tint: "bg-[color-mix(in_srgb,#8a5cd6_16%,transparent)] text-[#8a5cd6]" },
  redacao: { icon: PenLine, label: "Redação", tint: "bg-[color-mix(in_srgb,#d6457a_14%,transparent)] text-[#c23a6c]" },
};
const REV_TEXT = { rev_24h: "Revisão de 24 horas", rev_7d: "Revisão de 7 dias", rev_30d: "Revisão de 30 dias" } as const;

function startHref(a: Activity) {
  // Assunto novo: começa pelo primeiro contato (teoria rápida) e de lá vai para as questões.
  if (a.kind === "estudo") return `/edital/${a.topicId}?primeiro=1`;
  if (a.kind === "revisao") return `/edital/${a.topicId}`;
  if (a.kind === "flashcards") return "/treinar?escopo=hoje";
  if (a.kind === "redacao") return "/redacao";
  return "/simulado";
}

async function Jornada({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { exam, profile, today, plan, planParts, planTopics, sessions, week } = await getJourney();
  const nowMs = new Date().getTime();
  const tab = sp.aba === "plano" ? "plano" : "agenda";
  const selected = typeof sp.dia === "string" && ISO.test(sp.dia) ? sp.dia : today;
  const weekStart = addDays(selected, -((weekday(selected) + 6) % 7));
  const weekDays = [...Array(7)].map((_, i) => addDays(weekStart, i));
  const byDate = new Map(plan.days.map((d) => [d.date, d]));
  const partOf = new Map(planParts.map((p) => [p.id, p]));
  const topicOf = new Map(planTopics.map((t) => [t.id, t]));
  const sessionsOn = (d: string) => sessions.filter((s) => s.day === d);
  const name = greetingName(profile?.display_name as string | null);

  // Progresso do edital: os cursos base (opcionais) ficam de fora.
  const baseParts = new Set(planParts.filter((p) => p.base).map((p) => p.id));
  const editalTopics = planTopics.filter((t) => !baseParts.has(t.partId));
  const studied = editalTopics.filter((t) => t.firstSession).length;
  const total = editalTopics.length;
  const pct = total ? Math.round((studied / total) * 100) : 0;
  const phaseNow = plan.reta && today >= plan.reta.start ? "reta" : "base";
  const retaIdx = plan.reta ? plan.days.findIndex((d) => d.date === plan.reta!.start) : -1;
  const dayLink = (d: string) => `/jornada?dia=${d}`;

  return (
    <>
      <PageHero
        overlap
        eyebrow={`Jornada · ${exam.title}`}
        icon={Compass}
        title={name ? `${name}, este é o seu dia.` : "Este é o seu dia."}
        subtitle="Cronograma automático: o que não der para fazer hoje vai para o próximo dia com tempo livre. Nada se perde."
        aside={exam.exam_date ? <Countdown date={exam.exam_date} initialNow={nowMs} /> : undefined}
      >
        <nav aria-label="Visões da jornada" className="mt-3 flex gap-1 rounded-2xl bg-white/10 p-1">
          <Link
            href="/jornada"
            aria-current={tab === "agenda" ? "page" : undefined}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${tab === "agenda" ? "bg-white text-[#0b1626]" : "text-white"}`}
          >
            <CalendarDays aria-hidden className="size-4" /> Agenda do dia
          </Link>
          <Link
            href="/jornada?aba=plano"
            aria-current={tab === "plano" ? "page" : undefined}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${tab === "plano" ? "bg-white text-[#0b1626]" : "text-white"}`}
          >
            <LayoutGrid aria-hidden className="size-4" /> Plano de estudos
          </Link>
        </nav>
      </PageHero>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {tab === "agenda" ? (
            <>
              <section className="paper-card flex flex-col gap-3" aria-label="Semana">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={dayLink(addDays(weekStart, -7))}
                    className="grid size-10 place-items-center rounded-full bg-soft"
                    aria-label="Semana anterior"
                  >
                    <ChevronLeft aria-hidden className="size-5" />
                  </Link>
                  <div className="text-center">
                    <p className="font-bold">
                      {short(weekStart)} a {short(addDays(weekStart, 6))}
                    </p>
                    {selected !== today && (
                      <Link href="/jornada" className="text-sm font-semibold text-ink underline">
                        Ir para hoje
                      </Link>
                    )}
                  </div>
                  <Link
                    href={dayLink(addDays(weekStart, 7))}
                    className="grid size-10 place-items-center rounded-full bg-soft"
                    aria-label="Próxima semana"
                  >
                    <ChevronRight aria-hidden className="size-5" />
                  </Link>
                </div>
                <ol className="grid grid-cols-7 gap-1.5">
                  {weekDays.map((d) => {
                    const past = d < today;
                    const pd = byDate.get(d);
                    const done = sessionsOn(d);
                    const dots = past
                      ? [...new Set(done.map((s) => partOf.get(topicOf.get(s.user_topic_id ?? "")?.partId ?? "")?.color ?? "blue"))]
                      : [
                          ...new Set(
                            (pd?.activities ?? []).map((a) =>
                              a.partId
                                ? (partOf.get(a.partId)?.color ?? "blue")
                                : a.kind === "simulado"
                                  ? "purple"
                                  : a.kind === "redacao"
                                    ? "pink"
                                    : "orange",
                            ),
                          ),
                        ];
                    const on = d === selected;
                    return (
                      <li key={d}>
                        <Link
                          href={dayLink(d)}
                          aria-current={on ? "date" : undefined}
                          className={`flex h-full flex-col items-center gap-1 rounded-xl px-0.5 py-2 text-center ${on ? "bg-[var(--btn-dark)] text-white" : past ? "bg-soft/60 text-muted" : "bg-soft"}`}
                        >
                          <span className="text-[0.65rem] font-bold uppercase">{fmt(d, { weekday: "short" }).replace(".", "")}</span>
                          <span className="text-xl font-extrabold">{d.slice(8)}</span>
                          <span className="flex h-2 gap-0.5" aria-hidden>
                            {dots.slice(0, 4).map((c) => (
                              <span key={c} className={`part-${c} part-bar size-1.5 rounded-full`} />
                            ))}
                          </span>
                          <span className="hidden text-[0.65rem] sm:block">
                            {past
                              ? done.length
                                ? `${done.length} feito${done.length > 1 ? "s" : ""}`
                                : "—"
                              : pd?.minutes
                                ? fmtMinutes(pd.minutes)
                                : "livre"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {plan.leftOut.length > 0 && (
                <ShortfallNote
                  weekly={fmtMinutes(plan.weeklyMinutes)}
                  included={plan.included}
                  pending={plan.pending}
                  signature={`${plan.included}/${plan.pending}/${plan.weeklyMinutes}`}
                />
              )}

              <DayDetail
                date={selected}
                today={today}
                day={byDate.get(selected) ?? null}
                done={sessionsOn(selected).map((s) => ({
                  id: s.id,
                  title: topicOf.get(s.user_topic_id ?? "")?.title ?? "Assunto apagado",
                  q: s.questions_count,
                  ok: s.correct_count,
                }))}
                partName={(id) => partOf.get(id)?.name ?? ""}
                partColor={(id) => partOf.get(id)?.color ?? "blue"}
                beyond={plan.days.length > 0 && selected > plan.days.at(-1)!.date}
              />
            </>
          ) : (
            <PlanView plan={plan.days} parts={planParts} topics={planTopics} leftOut={new Set(plan.leftOut.map((t) => t.id))} />
          )}
        </div>

        <aside className="flex flex-col gap-4" aria-label="Seu progresso na jornada">
          <section className="paper-card flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Ring pct={pct} size={76} stroke={8} color="var(--ink)">
                <span className="text-lg font-extrabold">{pct}%</span>
              </Ring>
              <div>
                <p className="eyebrow text-ink">Seu progresso</p>
                <p className="text-lg font-bold">
                  {studied} de {total} assuntos
                </p>
                <p className="text-xs text-muted">
                  {sessions.length} {sessions.length === 1 ? "sessão" : "sessões"} · {fmtMinutes(plan.weeklyMinutes)} por semana
                </p>
              </div>
            </div>
            {(plan.base || plan.reta) && (
              <>
                <div className="flex h-2 overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
                  {plan.base && <span className="h-full bg-[var(--ink)]" style={{ flex: retaIdx >= 0 ? retaIdx : plan.days.length }} />}
                  {plan.reta && <span className="h-full bg-[var(--marker)]" style={{ flex: retaIdx >= 0 ? plan.days.length - retaIdx : 1 }} />}
                </div>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {plan.base && (
                    <li className="flex items-center justify-between rounded-lg bg-soft px-3 py-2">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="size-2 rounded-full bg-[var(--ink)]" /> Base
                      </span>
                      <span className="text-xs text-muted">
                        {short(plan.base.start)} a {short(plan.base.end)}
                      </span>
                    </li>
                  )}
                  {plan.reta && (
                    <li className="flex items-center justify-between rounded-lg bg-soft px-3 py-2">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="size-2 rounded-full bg-[var(--marker)]" /> Reta final
                      </span>
                      <span className="text-xs text-muted">
                        {short(plan.reta.start)} a {short(plan.reta.end)}
                      </span>
                    </li>
                  )}
                </ul>
                <p className="text-sm text-muted">
                  <b className="text-[var(--text)]">Agora: {phaseNow === "reta" ? "Reta final" : "Base"}.</b>{" "}
                  {phaseNow === "reta"
                    ? "Simulado toda semana e revisões em dia; o que faltar do edital continua entrando no tempo livre."
                    : "Primeiro contato com cada assunto, pelo Método Reverso, com revisões em 24 horas, 7 e 30 dias."}
                </p>
              </>
            )}
            {!exam.exam_date ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted">
                  Sem data de prova: o plano vai até cobrir o edital inteiro no seu ritmo
                  {plan.endsBy ? (
                    <>
                      {" "}
                      (último assunto novo em <b className="text-[var(--text)]">{short(plan.endsBy)}</b>)
                    </>
                  ) : null}
                  . Quando você definir a data, entra a reta final com simulados.
                </p>
                <ExamDateForm id={exam.id} date={null} min={addDays(today, 1)} />
              </div>
            ) : (
              <ExamDateForm id={exam.id} date={exam.exam_date} min={addDays(today, 1)} compact />
            )}
          </section>

          {plan.leftOut.length > 0 && (
            <details className="paper-card text-sm">
              <summary className="cursor-pointer font-bold">
                {plan.leftOut.length} {plan.leftOut.length === 1 ? "assunto ficou" : "assuntos ficaram"} fora do plano
              </summary>
              <ul className="mt-2 flex flex-col gap-1">
                {plan.leftOut.map((t) => (
                  <li key={t.id}>
                    <Link href={`/edital/${t.id}`} className="underline">
                      {t.title}
                    </Link>{" "}
                    <span className="text-xs text-muted">· {partOf.get(t.partId)?.name}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <section className="paper-card flex flex-col gap-1 p-2">
            <Link href="/jornada/tempo" className="flex items-center gap-3 rounded-xl p-3 hover:bg-soft">
              <SlidersHorizontal aria-hidden className="size-5 text-ink" />
              <span>
                <b className="block">Ajustar meu tempo</b>
                <span className="text-xs text-muted">
                  {week.filter((m) => m > 0).length} dias por semana · {fmtMinutes(plan.weeklyMinutes)}
                </span>
              </span>
            </Link>
            <details className="rounded-xl p-3 text-sm hover:bg-soft">
              <summary className="cursor-pointer font-bold">Como o plano foi montado</summary>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-muted">
                <li>Cada dia usa o tempo que você escolheu para aquele dia da semana.</li>
                <li>Primeiro entram as revisões vencidas, depois os flashcards do dia e, na reta final, um simulado por semana.</li>
                <li>No tempo que sobra entram assuntos novos, na ordem do edital. As partes que valem mais pontos aparecem com mais frequência.</li>
                <li>
                  Prioridade alta: 1h30 de estudo; média: 1h; baixa: 45 min. Num dia com menos tempo sobrando, o assunto encaixa numa sessão menor
                  (mínimo de 30 min).
                </li>
                <li>
                  Cursos base vêm em gotas: uma aula curta (20 min) no mesmo dia do assunto que ela prepara, logo antes dele. Elas não geram revisões
                  extras: os cards automáticos cuidam disso.
                </li>
                <li>Redação: uma por semana; com menos de 8 h de estudo por semana, a cada 2 semanas.</li>
                <li>Se você não fizer algo, o plano é refeito sozinho: vai para o próximo dia com tempo.</li>
              </ul>
            </details>
          </section>
        </aside>
      </div>
    </>
  );
}

function DayDetail({
  date,
  today,
  day,
  done,
  partName,
  partColor,
  beyond,
}: {
  date: string;
  today: string;
  day: PlanDay | null;
  done: { id: string; title: string; q: number; ok: number }[];
  partName: (id: string) => string;
  partColor: (id: string) => string;
  beyond: boolean;
}) {
  const past = date < today;
  const acts = past ? [] : (day?.activities ?? []);
  const groups = new Map<string, Activity[]>();
  for (const a of acts) {
    const k = a.partId ?? a.kind;
    groups.set(k, [...(groups.get(k) ?? []), a]);
  }
  const label = (k: string) => (k === "flashcards" ? "Flashcards" : k === "simulado" ? "Simulado" : k === "redacao" ? "Redação" : partName(k));
  const color = (k: string) => (k === "flashcards" ? "orange" : k === "simulado" ? "purple" : k === "redacao" ? "pink" : partColor(k));
  const title = fmt(date, { weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="paper-card flex flex-col gap-4" aria-labelledby="dia-t">
      <div>
        <p className="eyebrow text-ink">{date === today ? "Hoje" : past ? "Dia que passou" : "Planejado"}</p>
        <h2 id="dia-t" className="text-2xl font-extrabold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted">
          {past
            ? `${done.length} ${done.length === 1 ? "sessão feita" : "sessões feitas"}`
            : `${done.length} de ${done.length + acts.length} concluídas · ${fmtMinutes(day?.minutes ?? 0)}${day?.capacity ? ` de ${fmtMinutes(day.capacity)}` : ""}`}
        </p>
      </div>

      {groups.size > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Resumo do dia">
          {[...groups].map(([k, list]) => (
            <li key={k} className="chip border-[var(--rule)] bg-soft text-sm">
              <span className={`part-${color(k)} part-bar size-2 rounded-full`} aria-hidden />
              {label(k)} · {fmtMinutes(list.reduce((s, a) => s + a.minutes, 0))}
            </li>
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <ul className="flex flex-col gap-2">
          {done.map((s) => (
            <li key={s.id} className="flex items-center gap-3 rounded-xl bg-[color-mix(in_srgb,var(--good)_10%,transparent)] p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--good)] text-white">
                <Check aria-hidden className="size-5" />
              </span>
              <span className="min-w-0">
                <b className="block">{s.title}</b>
                <span className="text-xs text-muted">Concluída{s.q ? ` · ${s.ok}/${s.q} questões` : ""}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {[...groups].map(([k, list]) => (
        <div key={k} className="flex flex-col gap-2">
          <h3 className="flex items-center justify-between gap-2 font-bold">
            <span className="flex items-center gap-2">
              <span className={`part-${color(k)} part-bar size-2.5 rounded-full`} aria-hidden />
              {label(k)}
            </span>
            <span className="text-xs font-semibold text-muted">
              {list.length} · {fmtMinutes(list.reduce((s, a) => s + a.minutes, 0))}
            </span>
          </h3>
          <ul className="flex flex-col gap-2">
            {list.map((a) => {
              const K = KIND[a.kind];
              return (
                <li key={a.id} className="flex flex-col gap-3 rounded-xl bg-soft p-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${K.tint}`}>
                      <K.icon aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <b className="block">{a.title}</b>
                      <span className="text-xs text-muted">
                        {a.rev ? REV_TEXT[a.rev] : K.label} · {fmtMinutes(a.minutes)}
                      </span>
                      <details className="text-xs">
                        <summary className="cursor-pointer font-semibold text-ink">Por que agora?</summary>
                        <p className="mt-1 text-muted">{a.reason}</p>
                      </details>
                    </div>
                  </div>
                  <ActivityActions kind={a.kind} topicId={a.topicId} rev={a.rev} startHref={startHref(a)} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {!past && acts.length === 0 && (
        <p className="rounded-xl border-2 border-dashed border-[var(--rule)] p-4 text-sm text-muted">
          {beyond
            ? "Esse dia fica depois da prova (ou fora das 8 semanas planejadas)."
            : day && day.capacity === 0
              ? "Dia livre na sua semana. Descanso também faz parte! Para estudar neste dia, ajuste o seu tempo."
              : done.length
                ? "Tudo feito por hoje. 🎉"
                : "Nada planejado para este dia."}
        </p>
      )}
      {past && done.length === 0 && <p className="text-sm text-muted">Nenhuma sessão registrada neste dia.</p>}
    </section>
  );
}

function PlanView({
  plan,
  parts,
  topics,
  leftOut,
}: {
  plan: PlanDay[];
  parts: { id: string; name: string; color: string; points: number }[];
  topics: { id: string; partId: string; title: string; firstSession: string | null }[];
  leftOut: Set<string>;
}) {
  const when = new Map<string, string>();
  for (const d of plan) for (const a of d.activities) if (a.kind === "estudo" && a.topicId && !when.has(a.topicId)) when.set(a.topicId, d.date);
  return (
    <>
      {parts.map((p) => {
        const list = topics.filter((t) => t.partId === p.id);
        const done = list.filter((t) => t.firstSession).length;
        return (
          <section key={p.id} className={`paper-card part-${p.color} flex flex-col gap-3`} aria-labelledby={`pp-${p.id}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 id={`pp-${p.id}`} className="text-lg font-bold">
                {p.name}
              </h2>
              <span className="text-xs font-semibold text-muted">
                {done}/{list.length} estudados · {p.points} pts
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
              <div className="part-bar h-full rounded-full" style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
            </div>
            <ol className="flex flex-col divide-y divide-[var(--rule)]">
              {list.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link href={`/edital/${t.id}`} className="min-w-0 hover:underline">
                    {t.title}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${t.firstSession ? "bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-good" : leftOut.has(t.id) ? "bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-bad" : "bg-soft"}`}
                  >
                    {t.firstSession
                      ? `✓ ${short(t.firstSession)}`
                      : leftOut.has(t.id)
                        ? "fora do plano"
                        : when.has(t.id)
                          ? short(when.get(t.id)!)
                          : "—"}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}
