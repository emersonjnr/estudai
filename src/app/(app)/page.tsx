import Link from "next/link";
import { Suspense } from "react";
import { BookOpenCheck, ClipboardCheck, Compass, Flame, GraduationCap, Layers, PenLine, Target } from "lucide-react";
import { getJourney } from "@/lib/data/journey";
import { fmtMinutes } from "@/domain/plan";
import { greetingName } from "@/domain/names";
import { daysBetween, streak, todayISO } from "@/domain/study";
import { PageHero, HeroChip } from "@/components/page-hero";
import { Countdown } from "@/components/countdown";
import { Ring } from "@/components/ring";
import { ToolCard } from "@/components/tool-card";
import { SessionCard } from "./session-card";
import { NotificationsCard } from "./notifications-card";

export default function CentralPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo sua central…</p>}>
      <Central searchParams={searchParams} />
    </Suspense>
  );
}

async function Central({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { exam, parts, topics, sessions, profile, plan, cardsToday } = await getJourney();
  const todayPlan = plan.days[0]?.activities ?? [];

  const today = todayISO();
  const nowMs = new Date().getTime();
  // Cursos base são opcionais: ficam fora do progresso do edital.
  const baseParts = new Set(parts.filter((p) => p.is_base).map((p) => p.id));
  const baseTopics = topics.filter((t) => baseParts.has(t.user_part_id));
  const editalTopics = topics.filter((t) => !baseParts.has(t.user_part_id));
  const baseDone = baseTopics.filter((t) => t.first_session_on).length;
  const hasEssay = plan.days.some((d) => d.activities.some((a) => a.kind === "redacao"));
  const dom = editalTopics.filter((t) => t.status === "dominado").length;
  const studying = editalTopics.filter((t) => t.status === "estudando" || t.status === "revisar").length;
  const domPct = editalTopics.length ? Math.round((dom / editalTopics.length) * 100) : 0;
  // Mesma fila da tela de Flashcards: vencidas + novas até o teto diário.
  const due = cardsToday;
  const q = sessions.reduce((s, x) => s + x.questions_count, 0);
  const ok = sessions.reduce((s, x) => s + x.correct_count, 0);
  const st = streak(
    sessions.map((s) => s.day),
    today,
  );
  const left = exam.exam_date ? daysBetween(today, exam.exam_date) : null;
  const todays = sessions.filter((s) => s.day === today);
  const titleOf = new Map(topics.map((t) => [t.id, t.title]));
  const date = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(nowMs));
  const name = greetingName(profile?.display_name as string | null);
  const hours = profile?.hours_per_day ? String(profile.hours_per_day).replace(".", ",") : null;

  return (
    <>
      <PageHero
        overlap
        eyebrow={exam.title}
        icon={Target}
        title={name ? `${name}, este é o seu dia.` : "Este é o seu dia."}
        subtitle={
          <>
            <span className="capitalize">{date}</span>
            {hours ? ` · seu ritmo: ${hours}h por dia` : ""}
            {left != null && left > 0 ? " · cada dia conta, e você está construindo isso." : ""}
          </>
        }
        aside={exam.exam_date ? <Countdown date={exam.exam_date} initialNow={nowMs} /> : undefined}
      >
        {!name && (
          <Link
            href="/conta"
            className="chip border-[color-mix(in_srgb,var(--marker)_60%,transparent)] bg-[color-mix(in_srgb,var(--marker)_12%,transparent)]"
          >
            ✏️ Como quer ser chamado? Coloque seu nome
          </Link>
        )}
        <HeroChip>
          <Flame aria-hidden className="size-3.5" /> {st} {st === 1 ? "dia seguido" : "dias seguidos"}
        </HeroChip>
        <HeroChip tone={due ? "warn" : "neutral"}>
          <Layers aria-hidden className="size-3.5" /> {due} {due === 1 ? "card para hoje" : "cards para hoje"}
        </HeroChip>
      </PageHero>

      <section aria-labelledby="ferr-t">
        <h2 id="ferr-t" className="sr-only">
          Ferramentas
        </h2>
        <div className={`grid gap-4 sm:grid-cols-2 ${baseTopics.length || hasEssay ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
          <ToolCard
            href="/jornada"
            icon={Compass}
            art="ambar"
            artLabel="Jornada"
            title="Seu cronograma"
            text="O que estudar hoje, as revisões e os simulados, até o dia da prova."
            metric={
              todayPlan.length
                ? `${todayPlan.length} ${todayPlan.length > 1 ? "atividades" : "atividade"} hoje · ${fmtMinutes(plan.days[0].minutes)}`
                : todays.length
                  ? "Tudo feito por hoje 🎉"
                  : "Dia livre hoje"
            }
            cta="Abrir jornada"
          />
          <ToolCard
            href="/edital"
            icon={BookOpenCheck}
            art="azul"
            artLabel="Meu edital"
            title="Edital organizado"
            text="Partes, assuntos, prioridades, caderno e revisões de cada assunto."
            metric={`${editalTopics.length} assuntos · ${dom} dominados`}
            cta="Abrir edital"
          />
          <ToolCard
            href="/treinar?escopo=hoje"
            icon={Layers}
            art="verde"
            artLabel="Flashcards"
            title="Revisão espaçada"
            text="O que você erra volta logo; o que acerta, volta mais tarde."
            metric={due ? `${due} para revisar hoje` : "Nada vencido hoje 🎉"}
            cta={due ? "Revisar agora" : "Ver meus cards"}
            badge={due ? `${due} hoje` : undefined}
          />
          <ToolCard
            href="/simulado"
            icon={ClipboardCheck}
            art="roxo"
            artLabel="Simulados"
            title="Prova no formato real"
            text="Mesmo número de questões, pesos, tempo e nota mínima do seu edital."
            metric="Questões inéditas e revisadas"
            cta="Ir para simulados"
          />
          {baseTopics.length > 0 && (
            <ToolCard
              href="/base"
              icon={GraduationCap}
              art="teal"
              artLabel="Cursos base"
              title="Comece pela base"
              text="Lógica, matemática, fundamentos: o que os assuntos difíceis pressupõem. Já sabe? Faça o teste rápido e pule."
              metric={`${baseDone} de ${baseTopics.length} lições feitas`}
              cta="Ver os cursos"
            />
          )}
          {hasEssay && (
            <ToolCard
              href="/redacao"
              icon={PenLine}
              art="rosa"
              artLabel="Redação"
              title="Redação corrigida"
              text="Temas no estilo da banca e correção pelos critérios do edital, com nota por critério."
              metric="1 por semana · 4 correções por mês"
              cta="Escrever uma redação"
            />
          )}
        </div>
      </section>

      <Suspense fallback={null}>
        <NotificationsCard />
      </Suspense>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section className="paper-card flex flex-col gap-4" aria-labelledby="prog-t">
          <p className="eyebrow text-ink">Seu progresso</p>
          <div className="flex items-center gap-4">
            <Ring pct={domPct} size={96} stroke={9}>
              <span className="text-2xl font-extrabold">{domPct}%</span>
            </Ring>
            <div>
              <h2 id="prog-t" className="text-xl font-bold">
                {dom} de {editalTopics.length} assuntos dominados
              </h2>
              <p className="text-sm text-muted">{studying ? `${studying} em andamento.` : "Comece pelo estudo do dia."}</p>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-soft p-2">
              <dt className="text-xs text-muted">Acerto</dt>
              <dd className="text-xl font-extrabold">{q ? `${Math.round((ok / q) * 100)}%` : "–"}</dd>
            </div>
            <div className="rounded-xl bg-soft p-2">
              <dt className="text-xs text-muted">Questões</dt>
              <dd className="text-xl font-extrabold">{q}</dd>
            </div>
            <div className="rounded-xl bg-soft p-2">
              <dt className="text-xs text-muted">Sequência</dt>
              <dd className="text-xl font-extrabold">{st} 🔥</dd>
            </div>
          </dl>
          {todays.length > 0 && (
            <p className="text-sm">
              <b>Já feito hoje:</b>{" "}
              {todays
                .map(
                  (s) =>
                    `${titleOf.get(s.user_topic_id ?? "") ?? "assunto apagado"}${s.questions_count ? ` (${s.correct_count}/${s.questions_count})` : ""}`,
                )
                .join(" · ")}
            </p>
          )}
        </section>

        <section className="paper-card flex flex-col gap-3" aria-labelledby="partes-t">
          <div className="flex items-center justify-between gap-2">
            <h2 id="partes-t" className="text-lg font-bold">
              Progresso por parte do edital
            </h2>
            <Link href="/edital" className="text-sm font-semibold text-ink underline">
              Ver edital
            </Link>
          </div>
          {parts.map((p) => {
            const list = topics.filter((t) => t.user_part_id === p.id);
            const d = list.filter((t) => t.status === "dominado").length;
            const w = list.length ? (d / list.length) * 100 : 0;
            return (
              <div key={p.id} className={`part-${p.color} flex flex-col gap-1`}>
                <div className="flex justify-between gap-2 text-sm">
                  <b>{p.name}</b>
                  <span className="shrink-0 text-muted">{list.length ? `${d} de ${list.length}` : "sem assuntos"}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[var(--rule)]">
                  <div className="part-bar h-full rounded-full" style={{ width: `${w}%` }} />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <div id="sessao" className="scroll-mt-4">
        <SessionCard
          initialTopicId={typeof sp.assunto === "string" ? sp.assunto : undefined}
          budget={
            todayPlan.find((a) => a.kind === "estudo" && a.topicId === sp.assunto)?.minutes ??
            Math.min(120, Math.max(30, plan.days[0]?.capacity || 60))
          }
          topics={parts.map((p) => ({
            part: p.name,
            topics: topics.filter((t) => t.user_part_id === p.id).map((t) => ({ id: t.id, title: t.title })),
          }))}
        />
      </div>
    </>
  );
}
