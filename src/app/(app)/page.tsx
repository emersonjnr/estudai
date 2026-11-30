import Link from "next/link";
import { Suspense } from "react";
import { getEdital } from "@/lib/data/queries";
import { daysBetween, streak, todayISO } from "@/domain/study";
import { SessionCard } from "./session-card";
import { NotificationsCard } from "./notifications-card";

export default function InicioPage() {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo seu caderno…</p>}>
      <Inicio />
    </Suspense>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--rule)" strokeWidth="6" />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke="var(--good)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct / 100)}
        transform="rotate(-90 22 22)"
      />
    </svg>
  );
}

async function Inicio() {
  const { supabase, userId, exam, parts, topics, sessions, cards } = await getEdital();
  const { data: profile } = await supabase.from("profiles").select("display_name, hours_per_day").eq("user_id", userId).maybeSingle();

  const today = todayISO();
  const dom = topics.filter((t) => t.status === "dominado").length;
  const domPct = topics.length ? Math.round((dom / topics.length) * 100) : 0;
  const due = cards.filter((c) => new Date(c.due) <= new Date()).length;
  const q = sessions.reduce((s, x) => s + x.questions_count, 0);
  const ok = sessions.reduce((s, x) => s + x.correct_count, 0);
  const st = streak(
    sessions.map((s) => s.day),
    today,
  );
  const left = exam.exam_date ? daysBetween(today, exam.exam_date) : null;
  const todays = sessions.filter((s) => s.day === today);
  const titleOf = new Map(topics.map((t) => [t.id, t.title]));
  const date = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());

  return (
    <>
      <header>
        <h1 className="font-hand text-4xl text-ink">Oi{profile?.display_name ? `, ${profile.display_name}` : ""}! 👋</h1>
        <p className="text-muted">
          {date}. {profile?.hours_per_day ? `Seu plano: ${String(profile.hours_per_day).replace(".", ",")}h por dia.` : ""}
        </p>
      </header>

      <Suspense fallback={null}>
        <NotificationsCard />
      </Suspense>

      <section aria-label="Resumo" className="grid grid-cols-2 gap-3">
        <div className="paper-card flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold">
              {dom}
              <small className="text-base text-muted">/{topics.length}</small>
            </span>
            <Ring pct={domPct} />
          </div>
          <span className="text-sm">assuntos dominados</span>
        </div>
        <Link href="/treinar?escopo=hoje" className="paper-card flex flex-col gap-1 ring-2 ring-[var(--ink)]">
          <span className="text-3xl font-bold text-ink">{due}</span>
          <span className="text-sm">cards para revisar hoje</span>
          <span className="text-xs text-muted">Toque para treinar</span>
        </Link>
        <div className="paper-card flex flex-col gap-1">
          <span className="text-3xl font-bold">{st} 🔥</span>
          <span className="text-sm">{st === 1 ? "dia seguido" : "dias seguidos"} estudando</span>
        </div>
        <div className="paper-card flex flex-col gap-1">
          <span className="text-3xl font-bold">{q ? `${Math.round((ok / q) * 100)}%` : "–"}</span>
          <span className="text-sm">de acerto nas questões</span>
          <span className="text-xs text-muted">{q ? `${ok} de ${q}` : "ainda sem questões"}</span>
        </div>
      </section>

      {left != null && (
        <section className="paper-card flex items-center justify-between border-2 border-[var(--marker)]">
          <div>
            <h2 className="font-bold">{exam.title}</h2>
            <span className="text-sm text-muted">
              {left > 0 ? "Cada dia conta. Você está construindo isso." : left === 0 ? "Respira fundo. Você se preparou. 🍀" : "Prova realizada. Bora para a próxima!"}
            </span>
          </div>
          <div className="text-center">
            <span className="font-hand text-4xl text-ink">{left > 0 ? left : left === 0 ? "Hoje!" : "✓"}</span>
            {left > 0 && <span className="block text-xs">{left === 1 ? "dia para a prova" : "dias para a prova"}</span>}
          </div>
        </section>
      )}

      <SessionCard topics={parts.map((p) => ({ part: p.name, topics: topics.filter((t) => t.user_part_id === p.id).map((t) => ({ id: t.id, title: t.title })) }))} />

      {todays.length > 0 && (
        <p className="text-sm">
          <b>Já feito hoje:</b>{" "}
          {todays
            .map((s) => `${titleOf.get(s.user_topic_id ?? "") ?? "assunto apagado"}${s.questions_count ? ` (${s.correct_count}/${s.questions_count})` : ""}`)
            .join(" · ")}
        </p>
      )}

      <section className="paper-card flex flex-col gap-3" aria-labelledby="prog-t">
        <h2 id="prog-t" className="text-lg font-bold">
          Progresso por parte do edital
        </h2>
        {parts.map((p) => {
          const list = topics.filter((t) => t.user_part_id === p.id);
          const d = list.filter((t) => t.status === "dominado").length;
          const w = list.length ? (d / list.length) * 100 : 0;
          return (
            <div key={p.id} className={`part-${p.color} flex flex-col gap-1`}>
              <div className="flex justify-between gap-2 text-sm">
                <b>{p.name}</b>
                <span className="text-muted">{list.length ? `${d} de ${list.length}` : "sem assuntos"}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[var(--rule)]">
                <div className="part-bar h-full rounded-full" style={{ width: `${w}%` }} />
              </div>
            </div>
          );
        })}
        <Link href="/edital" className="btn self-start text-sm">
          Abrir Meu Edital
        </Link>
      </section>
      <p className="text-center text-sm">
        <Link href="/assinatura" className="text-ink underline">
          Minha assinatura
        </Link>
      </p>
    </>
  );
}
