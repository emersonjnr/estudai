"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/browser";
import { useToast } from "@/components/toast";
import {
  deleteMaterial,
  generateFromMaterial,
  readMaterial,
  saveMaterial,
  startMaterialUpload,
  suggestFromText,
  updateMaterial,
  type MaterialMeta,
  type Suggestion,
} from "./actions";

export interface TopicOpt {
  id: string;
  title: string;
  group: string;
}
export interface BoardOpt {
  slug: string;
  name: string;
}

const KIND_LABEL = { lei: "Lei / norma", autor: "Autor / obra", conteudo: "Conteúdo", outro: "Outro" } as const;

/** Seletor de assunto com busca (são centenas). */
export function TopicPicker({
  topics,
  value,
  onChange,
  id,
}: {
  topics: TopicOpt[];
  value: string | null;
  onChange: (v: string | null) => void;
  id?: string;
}) {
  const [q, setQ] = useState("");
  const fold = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const list = useMemo(() => {
    const f = fold(q.trim());
    return topics.filter((t) => !f || fold(t.title).includes(f) || t.id === value).slice(0, 300);
  }, [topics, q, value]);
  const groups = [...new Set(list.map((t) => t.group))];
  return (
    <div className="flex flex-col gap-1">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Procurar assunto…"
        className="field py-1.5 text-sm"
        aria-label="Procurar assunto"
      />
      <select id={id} className="field py-2 text-sm" value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">Sem assunto</option>
        {groups.map((g) => (
          <optgroup key={g} label={g}>
            {list
              .filter((t) => t.group === g)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

export function NewMaterial({ topics, boards }: { topics: TopicOpt[]; boards: BoardOpt[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [draft, setDraft] = useState<{ s: Suggestion; source: { path: string } | { text: string } } | null>(null);
  const [m, setM] = useState<MaterialMeta>({ title: "", kind: "conteudo", topicId: null, boardSlug: null, sourceUrl: "" });
  const router = useRouter();

  function open(s: Suggestion, source: { path: string } | { text: string }) {
    const t = topics.find((x) => x.id === s.topicId);
    setDraft({ s, source });
    setM({
      title: s.title,
      kind: s.kind,
      topicId: s.topicId,
      boardSlug: t?.group === "Banco do Brasil" ? "cesgranrio" : (boards.find((b) => b.slug === "ibam")?.slug ?? null),
      sourceUrl: "",
    });
    setMsg(null);
  }

  async function sendFile() {
    const file = fileRef.current?.files?.[0];
    if (!file) return setMsg({ ok: false, text: "Escolha um arquivo." });
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (file.size > 30 * 1024 * 1024) return setMsg({ ok: false, text: "O arquivo passa de 30 MB." });
    setBusy(true);
    setMsg({ ok: true, text: "Enviando…" });
    try {
      const slot = await startMaterialUpload(ext);
      if (!slot.ok) throw new Error(slot.message);
      const up = await createClient()
        .storage.from("corpus")
        .uploadToSignedUrl(slot.path, slot.token, file, { contentType: ext === "pdf" ? "application/pdf" : "text/plain" });
      if (up.error) throw new Error("O envio falhou. Confira a internet.");
      setMsg({ ok: true, text: "Lendo o texto…" });
      const r = await readMaterial(slot.path, file.name);
      if (!r.ok) throw new Error(r.message);
      open(r.s, { path: slot.path });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function usePaste() {
    setBusy(true);
    const r = await suggestFromText(paste);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.message });
    open(r.s, { text: paste });
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    const r = await saveMaterial(m, draft.source);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.message });
    setDraft(null);
    setPaste("");
    if (fileRef.current) fileRef.current.value = "";
    setMsg({ ok: true, text: "Material guardado como rascunho. Valide quando conferir o conteúdo." });
    router.refresh();
  }

  if (draft)
    return (
      <section className="paper-card flex flex-col gap-3">
        <h2 className="text-lg font-bold">Confira o material</h2>
        <p className="text-sm text-muted">
          {draft.s.chars.toLocaleString("pt-BR")} caracteres. Preenchi o que deu para descobrir; confira
          {!draft.s.topicId ? " (não achei o assunto)" : ""}.
        </p>
        <details className="rounded-xl bg-soft p-3 text-sm">
          <summary className="cursor-pointer font-semibold">Começo do texto</summary>
          <pre className="mt-2 font-sans whitespace-pre-wrap">{draft.s.preview}</pre>
        </details>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 font-semibold">
            Título
            <input className="field py-2 text-base" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1 font-semibold">
            Tipo
            <select className="field py-2 text-base" value={m.kind} onChange={(e) => setM({ ...m, kind: e.target.value as MaterialMeta["kind"] })}>
              {Object.entries(KIND_LABEL).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <div className={`flex flex-col gap-1 font-semibold ${!m.topicId ? "rounded-xl ring-2 ring-[var(--marker)]" : ""}`}>
            <label htmlFor="novo-assunto">Assunto</label>
            <TopicPicker id="novo-assunto" topics={topics} value={m.topicId} onChange={(v) => setM({ ...m, topicId: v })} />
          </div>
          <label className="flex flex-col gap-1 font-semibold">
            Banca (estilo das questões)
            <select className="field py-2 text-base" value={m.boardSlug ?? ""} onChange={(e) => setM({ ...m, boardSlug: e.target.value || null })}>
              <option value="">Escolher depois</option>
              {boards.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 font-semibold md:col-span-2">
            Link da fonte (opcional)
            <input
              className="field py-2 text-base"
              value={m.sourceUrl}
              onChange={(e) => setM({ ...m, sourceUrl: e.target.value })}
              placeholder="https://www2.camara.leg.br/…"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={busy} onClick={save}>
            {busy ? "Guardando…" : "Guardar material"}
          </button>
          <button className="btn" disabled={busy} onClick={() => setDraft(null)}>
            Cancelar
          </button>
        </div>
        {msg && <p className={msg.ok ? "note-ok" : "note-err"}>{msg.text}</p>}
      </section>
    );

  return (
    <section className="paper-card flex flex-col gap-4">
      <h2 className="text-lg font-bold">Adicionar material</h2>
      <p className="text-sm text-muted">
        Lei (texto oficial), resumo de autor ou conteúdo próprio. As questões geradas só podem usar o que está no material, por isso ele precisa ser
        confiável.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 font-semibold">
            Arquivo (PDF, TXT ou MD)
            <input ref={fileRef} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="field" />
          </label>
          <button className="btn-primary self-start" disabled={busy} onClick={sendFile}>
            {busy ? "Aguarde…" : "Enviar e ler"}
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 font-semibold">
            …ou cole o texto
            <textarea
              className="field min-h-28 text-sm"
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              placeholder="Cole aqui o texto da lei ou o resumo"
            />
          </label>
          <button className="btn self-start" disabled={busy || paste.trim().length < 50} onClick={usePaste}>
            Usar este texto
          </button>
        </div>
      </div>
      {msg && <p className={msg.ok ? "note-ok" : "note-err"}>{msg.text}</p>}
    </section>
  );
}

export interface MaterialRow {
  id: string;
  title: string;
  kind: keyof typeof KIND_LABEL;
  status: "rascunho" | "validado";
  topicId: string | null;
  topicTitle: string | null;
  boardSlug: string | null;
  chars: number;
  chunks: number;
  sourceUrl: string | null;
  sourceFile: string | null;
  preview: string;
}

export function MaterialCard({ m, topics, boards, aiLabel }: { m: MaterialRow; topics: TopicOpt[]; boards: BoardOpt[]; aiLabel: string }) {
  const [pending, start] = useTransition();
  const [chunk, setChunk] = useState(0);
  const [editing, setEditing] = useState(false);
  const [topicId, setTopicId] = useState(m.topicId);
  const router = useRouter();
  const toast = useToast();
  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, okMsg?: string) =>
    start(async () => {
      const r = await fn();
      toast(r.ok ? (okMsg ?? "Salvo.") : (r.message ?? "Falhou."));
      if (r.ok) router.refresh();
    });

  return (
    <li className="paper-card flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <b className="block">{m.title}</b>
          <span className="text-xs text-muted">
            {KIND_LABEL[m.kind]} · {m.chars.toLocaleString("pt-BR")} caracteres{m.chunks > 1 ? ` · ${m.chunks} trechos` : ""}
            {m.sourceFile ? ` · ${m.sourceFile}` : ""}
          </span>
        </div>
        <span
          className={`chip ${m.status === "validado" ? "border-[var(--good)] text-good" : "border-[var(--marker)] bg-[color-mix(in_srgb,var(--marker)_15%,transparent)]"}`}
        >
          {m.status === "validado" ? "✓ validado" : "rascunho"}
        </span>
      </div>

      <div className="grid gap-2 text-sm md:grid-cols-2">
        <div>
          <span className="text-xs font-bold text-muted uppercase">Assunto</span>
          {editing ? (
            <div className="flex flex-col gap-1">
              <TopicPicker topics={topics} value={topicId} onChange={setTopicId} />
              <button
                className="btn self-start py-1 text-sm"
                disabled={pending}
                onClick={() => {
                  setEditing(false);
                  run(() => updateMaterial(m.id, { topicId }));
                }}
              >
                Salvar assunto
              </button>
            </div>
          ) : (
            <p>
              {m.topicTitle ?? <span className="text-bad">sem assunto</span>}{" "}
              <button className="text-ink underline" onClick={() => setEditing(true)}>
                trocar
              </button>
            </p>
          )}
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-bold text-muted uppercase">Banca</span>
          <select
            className="field py-1.5 text-sm"
            value={m.boardSlug ?? ""}
            disabled={pending}
            onChange={(e) => run(() => updateMaterial(m.id, { boardSlug: e.target.value || null }))}
          >
            <option value="">Escolher…</option>
            {boards.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-ink">Ver o começo do texto</summary>
        <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-soft p-3 font-sans whitespace-pre-wrap">{m.preview}</pre>
        {m.sourceUrl && (
          <a href={m.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline">
            Abrir a fonte ↗
          </a>
        )}
      </details>

      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--rule)] pt-3">
        {m.chunks > 1 && (
          <select className="field py-1.5 text-sm" value={chunk} onChange={(e) => setChunk(Number(e.target.value))} aria-label="Trecho">
            {[...Array(m.chunks)].map((_, i) => (
              <option key={i} value={i}>
                Trecho {i + 1} de {m.chunks}
              </option>
            ))}
          </select>
        )}
        <button
          className="btn-primary px-4 py-2 text-sm"
          disabled={pending || !m.topicId || !m.boardSlug}
          title={!m.topicId || !m.boardSlug ? "Escolha o assunto e a banca" : undefined}
          onClick={() =>
            start(async () => {
              const r = await generateFromMaterial(m.id, chunk);
              toast(
                r.ok
                  ? `${r.saved} questões foram para revisão${r.rejected ? `, ${r.rejected} barradas pelas regras` : ""}${r.duplicates ? `, ${r.duplicates} repetidas` : ""}.`
                  : r.message,
              );
            })
          }
        >
          {pending ? "Gerando…" : "Gerar questões"}
        </button>
        <span className="text-xs text-muted">{aiLabel}</span>
        <span className="flex-1" />
        <button
          className="btn py-1.5 text-sm"
          disabled={pending}
          onClick={() => run(() => updateMaterial(m.id, { validated: m.status !== "validado" }))}
        >
          {m.status === "validado" ? "Voltar a rascunho" : "✓ Marcar como validado"}
        </button>
        <button
          className="text-sm font-semibold text-bad underline"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`Apagar "${m.title}"? As questões já geradas continuam no banco.`))
              run(() => deleteMaterial(m.id), "Material apagado.");
          }}
        >
          Apagar
        </button>
      </div>
      {m.status === "rascunho" && m.kind !== "lei" && (
        <p className="text-xs text-muted">Rascunho: as questões geradas daqui merecem revisão mais atenta até alguém validar o conteúdo.</p>
      )}
    </li>
  );
}
