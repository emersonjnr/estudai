import Link from "next/link";
import { Suspense } from "react";
import { getEdital } from "@/lib/data/queries";
import { PRIORITY, STATUS } from "@/lib/data/types";
import { accuracyByTopic, WEAK_THRESHOLD } from "@/domain/study";
import { AddPartForm, AddTopicForm, PartMenu } from "./edital-forms";
import { BookOpenCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export default function EditalPage() {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo seu edital…</p>}>
      <Edital />
    </Suspense>
  );
}

async function Edital() {
  const { supabase, exam, parts, topics, sessions, cards } = await getEdital();
  const { data: docs } = exam.exam_id
    ? await supabase.from("exam_documents").select("label, kind, url, first_seen_at").eq("exam_id", exam.exam_id).order("first_seen_at")
    : { data: null };
  const acc = accuracyByTopic(sessions);
  const cardsByTopic = new Map<string, number>();
  cards.forEach((c) => cardsByTopic.set(c.user_topic_id, (cardsByTopic.get(c.user_topic_id) ?? 0) + 1));

  return (
    <>
      <PageHero
        eyebrow="Meu edital"
        icon={BookOpenCheck}
        title={exam.title}
        subtitle="Toque num assunto para abrir o caderno e os cards."
        aside={
          <Link href="/concursos" className="btn border-white/15 bg-white/10 text-sm text-white">
            Trocar concurso
          </Link>
        }
      />

      {!!docs?.length && (
        <details className="paper-card text-sm">
          <summary className="cursor-pointer font-bold">📄 Documentos oficiais do concurso ({docs.length})</summary>
          <ul className="mt-2 flex flex-col gap-1">
            {docs.map((d) => (
              <li key={d.url}>
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-ink underline">
                  {d.label}
                </a>
                {d.kind === "retificacao" && <span className="ml-1 rounded bg-marker px-1 text-xs text-black">retificação</span>}
              </li>
            ))}
          </ul>
        </details>
      )}

      {parts.length === 0 && <p className="paper-card">Seu edital ainda está vazio. Comece criando as partes da prova (ex.: Língua Portuguesa).</p>}

      {parts.map((p) => {
        const list = topics.filter((t) => t.user_part_id === p.id);
        const done = list.filter((t) => t.status === "dominado").length;
        return (
          <section key={p.id} className={`paper-card flex flex-col gap-3 part-${p.color}`} aria-labelledby={`p-${p.id}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id={`p-${p.id}`} className="text-lg font-bold leading-tight">
                  {p.name}
                </h2>
                <span className="text-sm text-muted">
                  {p.questions_count ? `${p.questions_count} questões · peso ${Number(p.weight)} · ` : ""}
                  {done} de {list.length} dominados
                </span>
              </div>
              <PartMenu partId={p.id} name={p.name} />
            </div>

            <ul className="flex flex-col gap-2">
              {list.map((t) => {
                const a = acc.get(t.id);
                const weak = a?.pct != null && a.pct < WEAK_THRESHOLD;
                const nCards = cardsByTopic.get(t.id) ?? 0;
                return (
                  <li key={t.id}>
                    <Link
                      href={`/edital/${t.id}`}
                      className="flex items-center gap-3 rounded-xl border-2 border-[var(--rule)] p-3 hover:border-[var(--ink)]"
                    >
                      <span aria-label={STATUS[t.status].label} title={STATUS[t.status].label} className="text-2xl">
                        {STATUS[t.status].icon}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-semibold leading-snug">{t.title}</span>
                        <span className="text-xs text-muted">
                          {t.priority ? `Prioridade ${PRIORITY[t.priority]}` : "Sem prioridade"}
                          {a?.pct != null ? ` · ${Math.round(a.pct * 100)}% de acerto` : ""}
                          {nCards ? ` · ${nCards} card${nCards > 1 ? "s" : ""}` : ""}
                        </span>
                        {weak && <span className="text-xs font-bold text-bad">⚠️ Ponto fraco: abaixo de 60%</span>}
                      </span>
                      {t.priority === "alta" && <span className="rounded-full bg-marker px-2 py-0.5 text-xs font-bold text-black">Alta</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <AddTopicForm partId={p.id} />
          </section>
        );
      })}

      <AddPartForm examId={exam.id} />
      <p className="text-center text-sm">
        <Link href="/concursos" className="text-ink underline">
          Meus concursos (trocar ou adicionar)
        </Link>
      </p>
    </>
  );
}
