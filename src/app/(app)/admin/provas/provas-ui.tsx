"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { detectUpload, extractStep, finishUpload, startUpload, type UploadMetaInput } from "./actions";
import type { DetectedMeta } from "@/corpus/detect-meta";

export function UploadForm({ boards }: { boards: { slug: string; name: string }[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // Depois do envio: caminho no armazenamento + dados detectados (editáveis) para o admin confirmar.
  const [draft, setDraft] = useState<{ path: string; meta: UploadMetaInput; sure: DetectedMeta["sure"]; pages: number; scanned: boolean } | null>(
    null,
  );
  const router = useRouter();

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return setMsg({ ok: false, text: "Escolha o PDF." });
    if (file.size > 30 * 1024 * 1024) return setMsg({ ok: false, text: "O PDF passa de 30 MB." });
    setBusy(true);
    setMsg({ ok: true, text: "Enviando o PDF…" });
    try {
      const slot = await startUpload();
      if (!slot.ok) throw new Error(slot.message);
      // Direto do navegador para o armazenamento privado (não passa pelo limite de tamanho da Vercel).
      const up = await createClient().storage.from("corpus").uploadToSignedUrl(slot.path, slot.token, file, { contentType: "application/pdf" });
      if (up.error) throw new Error("O envio falhou. Confira a internet e tente de novo.");
      setMsg({ ok: true, text: "Lendo o PDF para descobrir banca, órgão e ano…" });
      const d = await detectUpload(slot.path);
      const base = file.name
        .replace(/\.pdf$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
      if (!d.ok) {
        setDraft({
          path: slot.path,
          meta: { kind: "prova", boardSlug: "", orgLabel: "", year: new Date().getFullYear(), title: base },
          sure: { kind: false, board: false, org: false, year: false },
          pages: 0,
          scanned: true,
        });
        setMsg({ ok: false, text: d.message });
      } else {
        const m = d.meta;
        setDraft({
          path: slot.path,
          meta: {
            kind: m.kind,
            boardSlug: m.boardSlug ?? "",
            orgLabel: m.orgLabel ?? "",
            year: m.year ?? new Date().getFullYear(),
            title: m.title || base,
          },
          sure: m.sure,
          pages: d.pages,
          scanned: d.scanned,
        });
        setMsg(null);
      }
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function confirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setMsg({ ok: true, text: "Guardando e separando o texto…" });
    try {
      const r = await finishUpload(draft.path, draft.meta);
      if (!r.ok) throw new Error(r.message);
      setMsg({
        ok: true,
        text: r.scanned
          ? `Guardado (${r.pages} páginas), mas é um PDF escaneado: sem texto para organizar de graça.`
          : draft.meta.kind === "prova"
            ? `Guardado: ${r.pages} páginas, ${r.chunks} pedaços. Agora toque em "Organizar questões" na lista abaixo.`
            : `Guardado (${r.pages} páginas).`,
      });
      setDraft(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const set = (patch: Partial<UploadMetaInput>) => draft && setDraft({ ...draft, meta: { ...draft.meta, ...patch } });
  const check = (ok: boolean) => (ok ? "" : "border-[var(--marker)] ring-2 ring-[color-mix(in_srgb,var(--marker)_45%,transparent)]");

  if (!draft)
    return (
      <form onSubmit={send} className="paper-card flex flex-col gap-3">
        <h2 className="text-lg font-bold">Enviar PDF</h2>
        <p className="text-sm text-muted">
          Prova, edital ou gabarito. Depois do envio eu leio o PDF e preencho banca, órgão, ano e título: você só confere.
        </p>
        <label className="flex flex-col gap-1 font-semibold">
          Arquivo (PDF)
          <input ref={fileRef} type="file" accept="application/pdf" required className="field" />
        </label>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Aguarde…" : "Enviar e ler o PDF"}
        </button>
        {msg && <p className={msg.ok ? "note-ok" : "note-err"}>{msg.text}</p>}
      </form>
    );

  const m = draft.meta;
  return (
    <form onSubmit={confirm} className="paper-card flex flex-col gap-3">
      <h2 className="text-lg font-bold">Confira os dados</h2>
      <p className="text-sm text-muted">
        {draft.scanned
          ? "Não achei texto no PDF (pode ser escaneado). Preencha à mão."
          : `Li ${draft.pages} páginas. O que ficou destacado em amarelo eu não achei com certeza: confira.`}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1 font-semibold">
          Tipo
          <select
            className={`field ${check(draft.sure.kind)}`}
            value={m.kind}
            onChange={(e) => set({ kind: e.target.value as UploadMetaInput["kind"] })}
          >
            <option value="prova">Prova</option>
            <option value="edital">Edital</option>
            <option value="gabarito">Gabarito</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Banca
          <select className={`field ${check(draft.sure.board)}`} value={m.boardSlug} onChange={(e) => set({ boardSlug: e.target.value })} required>
            <option value="" disabled>
              Escolha…
            </option>
            {boards.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Órgão / cidade
          <input className={`field ${check(draft.sure.org)}`} value={m.orgLabel} onChange={(e) => set({ orgLabel: e.target.value })} required />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Ano
          <input
            type="number"
            min={1990}
            max={2100}
            className={`field ${check(draft.sure.year)}`}
            value={Number(m.year)}
            onChange={(e) => set({ year: Number(e.target.value) })}
            required
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 font-semibold">
        Título
        <input className="field" value={m.title} onChange={(e) => set({ title: e.target.value })} required />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? "Aguarde…" : "Confirmar e guardar"}
        </button>
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() => {
            setDraft(null);
            setMsg(null);
          }}
        >
          Cancelar
        </button>
      </div>
      {msg && <p className={msg.ok ? "note-ok" : "note-err"}>{msg.text}</p>}
    </form>
  );
}

/** Organiza a prova pedaço por pedaço, com pausa (limite por minuto da IA grátis). Pode fechar e continuar depois. */
export function ExtractButton({ id, done, total }: { id: string; done: number; total: number }) {
  const [progress, setProgress] = useState({ done, total, saved: 0 });
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState("");
  const stop = useRef(false);
  const router = useRouter();

  async function run() {
    setRunning(true);
    stop.current = false;
    setMsg("");
    let cur = { ...progress };
    while (!stop.current) {
      const r = await extractStep(id);
      if (!r.ok) {
        setMsg(r.message);
        break;
      }
      cur = { done: r.chunksDone, total: r.chunksTotal, saved: cur.saved + r.saved };
      setProgress(cur);
      if (r.done) {
        setMsg(`Pronto: ${cur.saved} questões organizadas.`);
        router.refresh();
        break;
      }
      await new Promise((res) => setTimeout(res, 12000));
    }
    setRunning(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!running ? (
        <button className="btn py-1 text-sm" onClick={run}>
          {progress.done ? "Continuar organizando" : "Organizar questões"} ({progress.done}/{progress.total})
        </button>
      ) : (
        <>
          <span className="animate-pulse text-sm">
            Organizando… pedaço {progress.done}/{progress.total} · {progress.saved} questões
          </span>
          <button className="text-xs underline" onClick={() => (stop.current = true)}>
            Pausar
          </button>
        </>
      )}
      {msg && <span className="text-xs">{msg}</span>}
    </div>
  );
}
