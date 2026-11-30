import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { ReviewButtons } from "./review-buttons";

export default function QuestoesPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando questões…</p>}>
      <Questoes />
    </Suspense>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];

async function Questoes() {
  const { db } = await requireAdmin();
  const { data } = await db
    .from("questions")
    .select("id, stem, options, correct_index, explanation, question_style, confidence, model, source_ref, checks, exam_boards(name), topics(title)")
    .eq("status", "em_revisao")
    .order("created_at")
    .limit(30);

  return (
    <>
      <nav>
        <Link href="/admin" className="font-semibold text-ink underline">
          ← Admin
        </Link>
      </nav>
      <h1 className="font-hand text-3xl text-ink">Revisar questões ({data?.length ?? 0})</h1>
      <p className="text-sm text-muted">
        Confira: o gabarito está certo? Ele é sustentado pelo trecho da fonte? As alternativas erradas são claramente erradas? Na dúvida, rejeite.
      </p>
      {!data?.length && <p className="paper-card">Nada para revisar agora. 🎉</p>}
      {data?.map((q) => {
        const src = q.source_ref as { topico?: string; trecho_da_fonte?: string } | null;
        const warnings = ((q.checks as { code: string; blocking: boolean }[] | null) ?? []).filter((c) => !c.blocking);
        return (
          <article key={q.id} className="paper-card flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase text-muted">
              {(q.exam_boards as unknown as { name: string } | null)?.name} · {(q.topics as unknown as { title: string } | null)?.title} ·{" "}
              {q.question_style} · {q.model}
            </span>
            <p className="whitespace-pre-wrap">{q.stem}</p>
            <ol className="flex flex-col gap-1">
              {(q.options as string[]).map((o, k) => (
                <li
                  key={k}
                  className={k === q.correct_index ? "rounded-lg bg-[color-mix(in_srgb,var(--good)_18%,transparent)] p-1 font-semibold" : "p-1"}
                >
                  {LETTERS[k]}) {o}
                  {k === q.correct_index ? "  ← gabarito" : ""}
                </li>
              ))}
            </ol>
            {q.explanation && <p className="text-sm">💡 {q.explanation}</p>}
            {src?.trecho_da_fonte && (
              <p className="rounded-lg bg-[var(--rule)] p-2 text-sm">
                📄 <b>Fonte:</b> “{src.trecho_da_fonte}”
              </p>
            )}
            {warnings.length > 0 && <p className="text-xs text-bad">Avisos: {warnings.map((w) => w.code).join(", ")}</p>}
            <ReviewButtons id={q.id} />
          </article>
        );
      })}
    </>
  );
}
