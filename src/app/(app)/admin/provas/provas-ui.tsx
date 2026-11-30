"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { extractStep, finishUpload, startUpload, type UploadMetaInput } from "./actions";

export function UploadForm({ boards }: { boards: { slug: string; name: string }[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fileRef.current?.files?.[0];
    if (!file) return setMsg({ ok: false, text: "Escolha o PDF." });
    if (file.size > 30 * 1024 * 1024) return setMsg({ ok: false, text: "O PDF passa de 30 MB." });
    const meta: UploadMetaInput = {
      boardSlug: String(fd.get("board")),
      orgLabel: String(fd.get("org")),
      year: Number(fd.get("year")),
      title: String(fd.get("title")),
      kind: String(fd.get("kind")) as UploadMetaInput["kind"],
    };
    setBusy(true);
    setMsg({ ok: true, text: "Enviando o PDF…" });
    try {
      const slot = await startUpload(meta);
      if (!slot.ok) throw new Error(slot.message);
      // Direto do navegador para o armazenamento privado (não passa pelo limite de tamanho da Vercel).
      const up = await createClient().storage.from("corpus").uploadToSignedUrl(slot.path, slot.token, file, { contentType: "application/pdf" });
      if (up.error) throw new Error("O envio falhou. Confira a internet e tente de novo.");
      setMsg({ ok: true, text: "Lendo o texto do PDF…" });
      const r = await finishUpload(slot.path, meta);
      if (!r.ok) throw new Error(r.message);
      setMsg({
        ok: true,
        text: r.scanned
          ? `Guardado (${r.pages} páginas), mas é um PDF escaneado: sem texto para organizar de graça.`
          : meta.kind === "prova"
            ? `Guardado: ${r.pages} páginas, ${r.chunks} pedaços. Agora toque em "Organizar questões" na lista abaixo.`
            : `Guardado (${r.pages} páginas).`,
      });
      e.currentTarget?.reset?.();
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="paper-card flex flex-col gap-3">
      <h2 className="text-lg font-bold">Enviar PDF</h2>
      <label className="flex flex-col gap-1 font-semibold">
        Arquivo (PDF)
        <input ref={fileRef} type="file" accept="application/pdf" required className="field" />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 font-semibold">
          Tipo
          <select name="kind" className="field" defaultValue="prova">
            <option value="prova">Prova</option>
            <option value="edital">Edital</option>
            <option value="gabarito">Gabarito</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Banca
          <select name="board" className="field" defaultValue="ibam">
            {boards.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Órgão / cidade
          <input name="org" required className="field" placeholder="Prefeitura de Santos" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Ano
          <input name="year" type="number" required min={1990} max={2100} defaultValue={new Date().getFullYear()} className="field" />
        </label>
      </div>
      <label className="flex flex-col gap-1 font-semibold">
        Título
        <input name="title" required className="field" placeholder="Santos 2022 – Professor Adjunto I" />
      </label>
      <button className="btn-primary" disabled={busy}>
        {busy ? "Aguarde…" : "Enviar"}
      </button>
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
