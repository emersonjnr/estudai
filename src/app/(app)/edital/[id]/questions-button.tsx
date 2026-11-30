"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight } from "lucide-react";
import { startBlock } from "../../questoes/actions";

/** "Agora as questões": bloco de questões do assunto; sem questões revisadas, oferece provas anteriores ou registrar a sessão. */
export function QuestionsButton({ userTopicId, topicId }: { userTopicId: string; topicId: string | null }) {
  const [none, setNone] = useState(false);
  const [pending, start] = useTransition();
  function go() {
    if (!topicId) return setNone(true);
    start(async () => {
      const r = await startBlock("assunto", topicId);
      if (r && !r.ok) setNone(true);
    });
  }
  return (
    <>
      <button type="button" className="btn-primary self-start" onClick={go} disabled={pending}>
        {pending ? "Separando as questões…" : "Agora as questões (Método Reverso)"} <ArrowRight aria-hidden className="size-4" />
      </button>
      {none && (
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
    </>
  );
}
