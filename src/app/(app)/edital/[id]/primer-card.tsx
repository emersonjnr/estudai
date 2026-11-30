"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Lightbulb, PlayCircle } from "lucide-react";
import { generatePrimer } from "./primer-actions";
import { startBlock } from "../../questoes/actions";
import type { Primer } from "@/lib/data/primers";

/**
 * Passo 0 do Método Reverso para assunto novo: teoria rápida (10–15 min), depois as questões.
 * `highlight`: veio da Jornada ("Começar" de um assunto ainda não estudado).
 */
export function PrimerCard({
  userTopicId,
  topicId,
  title,
  initial,
  grounded: initialGrounded,
  canGenerate,
  highlight,
}: {
  userTopicId: string;
  /** Assunto do catálogo (as questões inéditas são ligadas a ele). */
  topicId: string | null;
  title: string;
  initial: Primer | null;
  grounded: boolean;
  canGenerate: boolean;
  highlight: boolean;
}) {
  const [primer, setPrimer] = useState(initial);
  const [grounded, setGrounded] = useState(initialGrounded);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(highlight || !!initial);
  const [noQuestions, setNoQuestions] = useState(false);
  const [starting, startQuestions] = useTransition();

  /** Abre um bloco de questões deste assunto (inéditas e revisadas). */
  function questions() {
    if (!topicId) return setNoQuestions(true);
    startQuestions(async () => {
      const r = await startBlock("assunto", topicId);
      if (r && !r.ok) setNoQuestions(true);
    });
  }
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} concurso aula`)}`;

  function load() {
    setOpen(true);
    start(async () => {
      const r = await generatePrimer(userTopicId);
      if (r.ok) {
        setPrimer(r.primer);
        setGrounded(r.grounded);
      } else setMsg(r.message);
    });
  }

  return (
    <section className={`paper-card flex flex-col gap-3 ${highlight ? "ring-2 ring-[var(--marker)]" : ""}`} aria-labelledby="primeiro-t">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--marker)_22%,transparent)]">
          <Lightbulb aria-hidden className="size-5" />
        </span>
        <div>
          <p className="eyebrow text-ink">Passo 0 · Primeiro contato</p>
          <h2 id="primeiro-t" className="text-lg font-bold">
            Nunca viu este assunto? Leia isto antes das questões (10–15 min)
          </h2>
          <p className="text-sm text-muted">
            Não é para decorar: é para conhecer os termos e a ideia geral. Depois as questões e a análise dos erros fazem o resto.
          </p>
        </div>
      </div>

      {!primer && !pending && (
        <div className="flex flex-wrap gap-2">
          {canGenerate && (
            <button type="button" className="btn-primary" onClick={load}>
              <Lightbulb aria-hidden className="size-4" /> Ver o primeiro contato
            </button>
          )}
          <a href={video} target="_blank" rel="noopener noreferrer" className="btn">
            <PlayCircle aria-hidden className="size-4" /> Prefiro uma videoaula curta
          </a>
        </div>
      )}
      {pending && <p className="text-sm text-muted">Preparando a teoria rápida… (só na primeira vez demora uns segundos)</p>}
      {msg && <p className="note-err text-sm">{msg}</p>}

      {primer && open && (
        <div className="flex flex-col gap-3">
          <p className="text-lg">{primer.resumo}</p>
          <div>
            <h3 className="font-bold">Ideias principais</h3>
            <ul className="mt-1 list-disc pl-5">
              {primer.ideias.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold">Termos que vão aparecer</h3>
            <dl className="mt-1 grid gap-1 sm:grid-cols-2">
              {primer.termos.map((t) => (
                <div key={t.termo} className="rounded-lg bg-soft px-3 py-2 text-sm">
                  <dt className="font-bold">{t.termo}</dt>
                  <dd>{t.definicao}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="font-bold">O que as bancas costumam cobrar</h3>
            <ul className="mt-1 list-disc pl-5">
              {primer.cobranca.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <p className="rounded-lg bg-soft px-3 py-2 text-sm">
            <b>Exemplo:</b> {primer.exemplo}
          </p>
          <p className="rounded-lg bg-[color-mix(in_srgb,var(--marker)_18%,transparent)] px-3 py-2 text-sm">
            <b>Cuidado:</b> {primer.cuidado}
          </p>
          <p className="text-xs text-muted">
            {grounded
              ? "Resumo feito a partir do material de referência do assunto."
              : "Resumo introdutório. Confira os detalhes no edital e no material do assunto."}{" "}
            <a href={video} target="_blank" rel="noopener noreferrer" className="text-ink underline">
              Ver videoaulas sobre o assunto ↗
            </a>
          </p>
        </div>
      )}

      {(primer || !canGenerate) && (
        <button type="button" className="btn-primary self-start" onClick={questions} disabled={starting}>
          {starting ? "Separando as questões…" : "Agora as questões (Método Reverso)"} <ArrowRight aria-hidden className="size-4" />
        </button>
      )}
      {noQuestions && (
        <div className="note-err flex flex-col gap-2 text-sm">
          <p>Ainda não há questões revisadas deste assunto. Enquanto isso, treine com questões reais de provas anteriores ou registre a sessão.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/questoes/filtrar?origem=provas" className="btn text-sm">
              Questões de provas anteriores
            </Link>
            <Link href={`/?assunto=${userTopicId}#sessao`} className="btn text-sm">
              Registrar a sessão de estudo
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
