"use client";

import { useEffect, useRef, useState } from "react";
import { saveNotes } from "@/lib/data/actions";

type SaveState = "idle" | "saving" | "ok" | "err";
const LABEL: Record<SaveState, string> = { idle: "", saving: "Salvando…", ok: "☁️ Tudo salvo", err: "⚠️ Não consegui salvar" };

/** Evento para o painel de cards: "Virar card" com o trecho selecionado. */
export const TURN_INTO_CARD = "caderno:virar-card";

export function NotesEditor({ topicId, initialHtml }: { topicId: string; initialHtml: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef(initialHtml);
  const [save, setSave] = useState<SaveState>("idle");

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = initialHtml;
  }, [initialHtml]);

  // Salva ao sair da página também.
  useEffect(() => {
    const flushOnHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", flushOnHide);
    return () => document.removeEventListener("visibilitychange", flushOnHide);
  });

  async function flush() {
    if (timer.current) clearTimeout(timer.current);
    const html = ref.current?.innerHTML ?? "";
    if (html === lastSaved.current) {
      // Nada mudou (ex.: digitou e apagou): não fica preso em "Salvando…".
      setSave((cur) => (cur === "saving" ? "ok" : cur));
      return;
    }
    setSave("saving");
    const r = await saveNotes(topicId, html);
    if (r.ok) lastSaved.current = html;
    setSave(r.ok ? "ok" : "err");
  }

  function onInput() {
    setSave("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 900);
  }

  function cmd(command: string, value?: string) {
    ref.current?.focus();
    // execCommand é obsoleto, mas segue suportado nos navegadores e é o que o protótipo usava.
    document.execCommand(command, false, value);
    onInput();
  }

  function turnIntoCard() {
    const sel = window.getSelection()?.toString().trim();
    if (!sel) {
      alertInline("Selecione um trecho do caderno primeiro.");
      return;
    }
    window.dispatchEvent(new CustomEvent(TURN_INTO_CARD, { detail: sel }));
  }

  const [hint, setHint] = useState("");
  function alertInline(m: string) {
    setHint(m);
    setTimeout(() => setHint(""), 2500);
  }

  const tools: [string, string, () => void][] = [
    ["B", "Negrito", () => cmd("bold")],
    ["I", "Itálico", () => cmd("italic")],
    ["U", "Sublinhado", () => cmd("underline")],
    ["• Lista", "Lista", () => cmd("insertUnorderedList")],
    ["1. Lista", "Lista numerada", () => cmd("insertOrderedList")],
    ["🖍️", "Marca-texto", () => cmd("hiliteColor", "#FFE36B")],
    ["Limpar", "Limpar formatação", () => cmd("removeFormat")],
  ];

  return (
    <div className="flex flex-col gap-2">
      <div role="toolbar" aria-label="Formatação" className="flex flex-wrap gap-1">
        {tools.map(([label, title, fn]) => (
          <button
            key={title}
            type="button"
            title={title}
            aria-label={title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={fn}
            className="rounded-lg border-2 border-[var(--rule)] px-3 py-1 font-bold"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={turnIntoCard}
          className="rounded-lg border-2 border-[var(--ink)] px-3 py-1 font-bold text-ink"
        >
          🃏 Virar card
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Caderno do assunto"
        onInput={onInput}
        onBlur={() => void flush()}
        className="notebook min-h-48 rounded-xl border-2 border-[var(--rule)] p-4 outline-none focus:border-[var(--ink)]"
      />
      <div className="flex justify-between text-sm">
        <span className="text-muted">{hint}</span>
        <span aria-live="polite" className={save === "err" ? "font-bold text-bad" : "text-muted"}>
          {LABEL[save]}
        </span>
      </div>
    </div>
  );
}
