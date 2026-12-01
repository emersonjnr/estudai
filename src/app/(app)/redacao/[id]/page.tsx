import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getEssay, essayContext } from "@/lib/data/essays";

export const metadata: Metadata = { title: "Correção da redação" };

export default function EssayResultPage({ params }: PageProps<"/redacao/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo a correção…</p>}>
      <Result params={params} />
    </Suspense>
  );
}

const fmt = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

async function Result({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [e, { rules }] = await Promise.all([/^[0-9a-f-]{36}$/i.test(id) ? getEssay(id) : Promise.resolve(null), essayContext()]);
  if (!e || !e.feedback) {
    return (
      <section className="paper-card flex flex-col gap-3">
        <p>Não encontrei essa redação.</p>
        <Link href="/redacao" className="btn-primary self-start">
          Voltar à redação
        </Link>
      </section>
    );
  }
  const f = e.feedback;
  const max = Number(e.max_score ?? rules?.maxScore ?? 100);
  const score = Number(e.score ?? 0);
  const min = rules?.minScore ?? null;
  const ok = min != null ? score >= min : null;
  const paras = e.body.split(/\n\s*\n/).filter((p: string) => p.trim());

  return (
    <div className="flex flex-col gap-4">
      <Link href="/redacao" className="btn self-start px-3 py-1.5 text-sm">
        <ArrowLeft aria-hidden className="size-4" /> Redação
      </Link>

      <section className="paper-card flex flex-col gap-2" aria-labelledby="nota-t">
        <p className="text-xs font-bold uppercase text-muted">{e.theme_title}</p>
        <h1 id="nota-t" className="text-3xl font-extrabold">
          {fmt(score)} <span className="text-lg font-bold text-muted">de {fmt(max)}</span>
        </h1>
        {f.zerada ? (
          <p className="note-err text-sm">Nota zero: {f.motivo_zero}</p>
        ) : (
          ok != null && (
            <p className={`text-sm font-semibold ${ok ? "text-good" : "text-bad"}`}>
              {ok ? `Acima do mínimo de ${fmt(min!)}. Continue assim.` : `Abaixo do mínimo de ${fmt(min!)}. Veja abaixo o que mais tira nota.`}
            </p>
          )
        )}
        <p className="text-xs text-muted">
          ~{f.lines} linhas · {f.words} palavras{e.minutes != null ? ` · ${e.minutes} min` : ""} · correção feita por IA com os critérios do edital
          (serve de treino; a banca pode divergir).
        </p>
      </section>

      <section className="paper-card flex flex-col gap-2" aria-labelledby="crit-t">
        <h2 id="crit-t" className="text-lg font-bold">
          Por critério
        </h2>
        <ul className="flex flex-col gap-2">
          {f.parts.map((p, i) => {
            const c = f.criterios.find((x) => x.nome === p.name) ?? f.criterios[i];
            return (
              <li key={p.name} className="rounded-lg bg-soft px-3 py-2">
                <div className="flex justify-between gap-2 text-sm font-bold">
                  <span>{p.name}</span>
                  <span>
                    {fmt(p.score)}/{fmt(p.max)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-[var(--rule)]" aria-hidden>
                  <div className="h-1.5 rounded-full bg-[var(--ink)]" style={{ width: `${Math.round((p.score / p.max) * 100)}%` }} />
                </div>
                {c?.comentario && <p className="mt-1 text-sm">{c.comentario}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {f.melhorar.length > 0 && (
          <section className="paper-card flex flex-col gap-1 text-sm">
            <h2 className="text-lg font-bold">O que mais tira nota</h2>
            <ol className="list-decimal pl-5">
              {f.melhorar.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
          </section>
        )}
        {f.pontos_fortes.length > 0 && (
          <section className="paper-card flex flex-col gap-1 text-sm">
            <h2 className="text-lg font-bold">Pontos fortes</h2>
            <ul className="list-disc pl-5">
              {f.pontos_fortes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="paper-card flex flex-col gap-3" aria-labelledby="texto-t">
        <h2 id="texto-t" className="text-lg font-bold">
          Seu texto, parágrafo por parágrafo
        </h2>
        {paras.map((p: string, i: number) => {
          const c = f.paragrafos.find((x) => x.numero === i + 1);
          return (
            <div key={i} className="flex flex-col gap-1">
              <p className="whitespace-pre-line font-serif leading-relaxed">{p.trim()}</p>
              {c && <p className="rounded-lg bg-[color-mix(in_srgb,var(--marker)_22%,transparent)] px-3 py-1.5 text-sm">{c.comentario}</p>}
            </div>
          );
        })}
      </section>

      {f.erros_norma.length > 0 && (
        <section className="paper-card flex flex-col gap-2 text-sm" aria-labelledby="norma-t">
          <h2 id="norma-t" className="text-lg font-bold">
            Norma-padrão
          </h2>
          <ul className="flex flex-col gap-1">
            {f.erros_norma.map((x, i) => (
              <li key={i} className="rounded-lg bg-soft px-3 py-2">
                <s className="text-bad">{x.trecho}</s> → <b>{x.correcao}</b> <span className="text-muted">· {x.regra}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="paper-card flex flex-col gap-2 text-sm">
        <h2 className="text-lg font-bold">Meta para a próxima</h2>
        <p>{f.proxima_vez}</p>
        <Link href="/redacao" className="btn-primary self-start">
          Escolher o próximo tema
        </Link>
      </section>
    </div>
  );
}
