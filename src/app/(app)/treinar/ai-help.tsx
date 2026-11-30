"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { conferirResposta, meExplica } from "@/lib/data/ai-actions";
import { SpeakButton } from "@/components/speak-button";

type Check = { veredito: "acertei" | "quase" | "errei"; acertou: string[]; faltou: string[]; comentario: string };
type Explain = { explicacao: string; exemplo_sala: string; macete: string; inseguro: boolean };
const VERDICT = { acertei: "🎯 Acertei", quase: "🤏 Quase", errei: "😬 Errei" } as const;

/** Botões de IA do treino. Cada clique conta na cota do mês (mostrada embaixo). */
export function AiHelp({ cardId, typed, canCheck }: { cardId: string; typed?: string; canCheck: boolean }) {
  const [check, setCheck] = useState<Check | null>(null);
  const [explain, setExplain] = useState<Explain | null>(null);
  const [msg, setMsg] = useState<{ text: string; upgrade?: boolean } | null>(null);
  const [quota, setQuota] = useState<string>("");
  const [pending, start] = useTransition();

  const handle = <T,>(
    r: { ok: true; data: T; quota: { used: number; limit: number } } | { ok: false; message: string; upgrade?: boolean },
    set: (d: T) => void,
  ) => {
    if (r.ok) {
      set(r.data);
      setMsg(null);
      setQuota(`IA usada ${r.quota.used} de ${r.quota.limit} vezes este mês`);
    } else setMsg({ text: r.message, upgrade: r.upgrade });
  };

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      <div className="grid grid-cols-2 gap-2">
        {canCheck && (
          <button
            className="btn text-sm"
            disabled={pending || !typed?.trim()}
            onClick={() => start(async () => handle(await conferirResposta(cardId, typed ?? ""), setCheck))}
          >
            🤖 Conferir minha resposta
          </button>
        )}
        <button
          className={`btn text-sm ${canCheck ? "" : "col-span-2"}`}
          disabled={pending}
          onClick={() => start(async () => handle(await meExplica(cardId), setExplain))}
        >
          🤖 Me explica
        </button>
      </div>
      {pending && <p className="animate-pulse text-sm text-muted">A IA está pensando…</p>}
      {msg && (
        <p className="note-err text-sm">
          {msg.text}{" "}
          {msg.upgrade && (
            <Link href="/assinatura" className="underline">
              Ver planos
            </Link>
          )}
        </p>
      )}
      {check && (
        <div className="rounded-xl border-2 border-[var(--ink)] p-3 text-sm">
          <p className="font-bold">A IA acha: {VERDICT[check.veredito]}</p>
          {check.acertou.length > 0 && <p>✅ Você lembrou: {check.acertou.join("; ")}</p>}
          {check.faltou.length > 0 && <p>➕ Faltou: {check.faltou.join("; ")}</p>}
          <p className="mt-1">{check.comentario}</p>
          <p className="mt-1 text-xs text-muted">Quem decide é você: escolha o botão abaixo.</p>
        </div>
      )}
      {explain && (
        <div className="rounded-xl border-2 border-[var(--rule)] p-3 text-sm">
          <p>{explain.explicacao}</p>
          <p className="mt-1">🏫 {explain.exemplo_sala}</p>
          <p className="mt-1 font-semibold">💡 Macete: {explain.macete}</p>
          <SpeakButton
            className="mt-2"
            label="Ouvir explicação"
            text={`${explain.explicacao} Exemplo: ${explain.exemplo_sala} Macete: ${explain.macete}`}
          />
          {explain.inseguro && <p className="mt-1 text-xs text-bad">⚠️ A IA não tem total segurança sobre algum ponto: confira no seu material.</p>}
        </div>
      )}
      {quota && <p className="text-right text-xs text-muted">{quota}</p>}
    </div>
  );
}
