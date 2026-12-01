"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { estimateLines, wordCount } from "@/domain/essay";
import { submitEssay } from "../actions";

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function EssayEditor({
  theme,
  lines: [minL, maxL],
  label,
  left,
  limit,
  suggestedMinutes,
}: {
  theme: { id: string; title: string; statement: string; tip: string | null };
  lines: [number, number];
  label: string;
  left: number;
  limit: number;
  suggestedMinutes: number;
}) {
  const key = `redacao:${theme.id}`;
  const [body, setBody] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const [err, setErr] = useState<{ message: string; upgrade?: boolean } | null>(null);
  const [showTip, setShowTip] = useState(false);
  const [pending, run] = useTransition();

  // Rascunho guardado no navegador: fechar a aba não perde o texto.
  useEffect(() => {
    try {
      // Lê o rascunho só depois de montar (no servidor não existe localStorage; ler no render quebraria a hidratação).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBody(localStorage.getItem(key) ?? "");
    } catch {}
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    try {
      if (loaded) localStorage.setItem(key, body);
    } catch {}
  }, [key, body, loaded]);
  useEffect(() => {
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, []);

  const lines = estimateLines(body);
  const words = wordCount(body);
  const secs = Math.floor((now - start) / 1000);
  const over = secs > suggestedMinutes * 60;
  const lineTone = lines > maxL ? "text-bad" : lines >= minL ? "text-good" : "text-muted";

  function send() {
    setErr(null);
    run(async () => {
      const r = await submitEssay(theme.id, body, secs / 60);
      // Sucesso redireciona para o resultado; aqui só chega erro.
      if (r && !r.ok) setErr(r);
      else localStorage.removeItem(key);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Link href="/redacao" className="btn px-3 py-1.5 text-sm">
          <ArrowLeft aria-hidden className="size-4" /> Temas
        </Link>
        <span className={`font-mono text-sm ${over ? "font-bold text-bad" : "text-muted"}`} aria-live="off">
          {mmss(secs)} / {suggestedMinutes}:00
        </span>
      </div>

      <section className="paper-card flex flex-col gap-2" aria-labelledby="tema-t">
        <p className="text-xs font-bold uppercase text-muted">{label}</p>
        <h1 id="tema-t" className="text-xl font-extrabold">
          {theme.title}
        </h1>
        <p className="whitespace-pre-line leading-relaxed">{theme.statement}</p>
        {theme.tip && (
          <div>
            <button type="button" className="text-sm font-semibold underline" onClick={() => setShowTip(!showTip)} aria-expanded={showTip}>
              {showTip ? "Esconder a dica" : "Ver uma dica (tente antes sem)"}
            </button>
            {showTip && <p className="mt-1 text-sm text-muted">{theme.tip}</p>}
          </div>
        )}
      </section>

      <section className="paper-card flex flex-col gap-2">
        <label htmlFor="texto" className="font-bold">
          Seu texto
        </label>
        <textarea
          id="texto"
          className="field min-h-[60vh] font-serif text-lg leading-8"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Escreva como na folha da prova: um parágrafo por bloco, deixando uma linha em branco entre eles."
          spellCheck={false}
          disabled={pending}
        />
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className={lineTone}>
            ~{lines} linhas (de {minL} a {maxL})
          </span>
          <span className="text-muted">{words} palavras</span>
          <span className="text-muted">corretor ortográfico desligado, como na prova</span>
        </p>
      </section>

      {err && (
        <div className="note-err flex flex-col gap-2 text-sm" role="alert">
          <p>{err.message}</p>
          {err.upgrade && (
            <Link href="/assinatura" className="btn self-start text-sm">
              Ver planos
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={send} disabled={pending || left === 0 || !body.trim()}>
          <Send aria-hidden className="size-4" /> {pending ? "Corrigindo… (uns 30 segundos)" : "Enviar para correção"}
        </button>
        <span className="text-sm text-muted">
          {left === 0
            ? `Você já usou as ${limit} correções deste mês. Renova no dia 1º; o rascunho fica salvo.`
            : `${left} de ${limit} correções restantes este mês.`}
        </span>
      </div>
    </div>
  );
}
