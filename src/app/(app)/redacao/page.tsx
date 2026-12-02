import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PenLine } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { getEssayHome } from "@/lib/data/essays";

export const metadata: Metadata = { title: "Redação" };

export default function RedacaoPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando a redação…</p>}>
      <Redacao />
    </Suspense>
  );
}

const br = (iso: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
/** O tema exato, quando o enunciado o traz entre aspas (“…”). */
const proposta = (statement: string) => /[“"]([^”"]{20,220})[”"]/.exec(statement)?.[1] ?? null;
const fmt = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

async function Redacao() {
  const { exam, rules, themes, essays, quota } = await getEssayHome();

  if (!rules) {
    return (
      <>
        <PageHero eyebrow="Redação" icon={PenLine} title="Redação e discursivas" />
        <section className="paper-card flex flex-col gap-2">
          <p>
            O edital de <b>{exam.title}</b> não tem redação nem questão discursiva. Quando você estudar para um concurso que tenha, os temas e a
            correção aparecem aqui.
          </p>
        </section>
      </>
    );
  }

  const done = new Map<string, number | null>();
  for (const e of [...essays].reverse()) if (e.theme_id) done.set(e.theme_id, e.score);
  const left = Math.max(0, quota.limit - quota.used);
  const pass = (s: number | null) => rules.minScore != null && s != null && s >= rules.minScore;

  return (
    <>
      <PageHero
        eyebrow={`Redação · ${exam.title}`}
        icon={PenLine}
        title={rules.label}
        subtitle={`Escreva no tempo da prova e receba a correção pelos critérios do edital. ${left} de ${quota.limit} correções restantes este mês.`}
      />

      <section className="paper-card flex flex-col gap-2 text-sm" aria-labelledby="regras-t">
        <h2 id="regras-t" className="text-lg font-bold">
          Como a banca corrige
        </h2>
        <ul className="flex flex-col gap-1">
          <li>
            <b>Linhas:</b> de {rules.lines[0]} a {rules.lines[1]}
            {rules.linesAssumed && <span className="text-muted"> (referência de treino; confira no edital novo)</span>}
            {rules.questions > 1 && <> · a prova tem {rules.questions} questões assim</>}
          </li>
          <li>
            <b>Nota:</b> até {fmt(rules.maxScore)} pontos{rules.minNote && <> · {rules.minNote}</>}
          </li>
          {rules.zeroRules && (
            <li>
              <b>Zera a nota:</b> {rules.zeroRules}
            </li>
          )}
        </ul>
        <div className="flex flex-wrap gap-1.5">
          {rules.criteria.map((c) => (
            <span key={c.name} className="chip border-[var(--rule)] bg-soft">
              {c.name} · {fmt(c.max)}
            </span>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="temas-t">
        <h2 id="temas-t" className="text-lg font-bold">
          Temas para treinar
        </h2>
        {themes.length === 0 && <p className="paper-card text-sm text-muted">Os temas deste concurso estão sendo preparados. Volte em instantes.</p>}
        {themes.map((t) => {
          const score = done.get(t.id);
          return (
            <article key={t.id} className="paper-card flex flex-wrap items-center justify-between gap-3">
              <span className="min-w-0 flex-1">
                <b>{t.title}</b>
                {!done.has(t.id) && proposta(t.statement) && (
                  <span className="block text-sm text-muted line-clamp-2">Tema: {proposta(t.statement)}</span>
                )}
                {done.has(t.id) && (
                  <span className={`block text-sm ${pass(score ?? null) ? "text-good" : "text-muted"}`}>
                    Já escrito · nota {score != null ? fmt(score) : "—"} de {fmt(rules.maxScore)}
                  </span>
                )}
              </span>
              <Link href={`/redacao/escrever?tema=${t.id}`} className={done.has(t.id) ? "btn" : "btn-primary"}>
                {done.has(t.id) ? "Escrever de novo" : "Escrever"}
              </Link>
            </article>
          );
        })}
      </section>

      {essays.length > 0 && (
        <section className="paper-card flex flex-col gap-2" aria-labelledby="hist-t">
          <h2 id="hist-t" className="text-lg font-bold">
            Suas redações
          </h2>
          <ul className="flex flex-col gap-1">
            {essays.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/redacao/${e.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg bg-soft px-3 py-2 text-sm hover:underline"
                >
                  <span className="min-w-0 truncate">
                    {br(e.created_at)} · {e.theme_title}
                  </span>
                  <b className={pass(e.score) ? "text-good" : ""}>
                    {e.score != null ? fmt(e.score) : "—"}/{fmt(e.max_score ?? rules.maxScore)}
                  </b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
