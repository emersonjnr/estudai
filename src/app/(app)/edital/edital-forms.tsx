"use client";

import { useState, useTransition } from "react";
import { addPart, addTopic, deletePart, renamePart } from "@/lib/data/actions";
import { useToast } from "@/components/toast";

export function AddTopicForm({ partId }: { partId: string }) {
  const [title, setTitle] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addTopic(partId, title);
          if (r.ok) setTitle("");
          else toast(r.message);
        });
      }}
    >
      <label className="sr-only" htmlFor={`nt-${partId}`}>
        Novo assunto
      </label>
      <input
        id={`nt-${partId}`}
        className="field min-w-0 flex-1 py-2 text-base"
        placeholder="+ Escrever um assunto"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
      />
      <button className="btn" disabled={pending || !title.trim()}>
        {pending ? "…" : "Adicionar"}
      </button>
    </form>
  );
}

export function AddPartForm({ examId }: { examId: string }) {
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form
      className="paper-card flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addPart(examId, name);
          if (r.ok) setName("");
          else toast(r.message);
        });
      }}
    >
      <label htmlFor="np" className="font-bold">
        Nova parte do edital
      </label>
      <div className="flex gap-2">
        <input
          id="np"
          className="field min-w-0 flex-1 py-2 text-base"
          placeholder="ex.: Conhecimentos Pedagógicos"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
        />
        <button className="btn" disabled={pending || !name.trim()}>
          Criar
        </button>
      </div>
    </form>
  );
}

export function PartMenu({ partId, name }: { partId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [value, setValue] = useState(name);
  const [pending, start] = useTransition();
  const toast = useToast();

  if (!open)
    return (
      <button className="text-sm font-semibold text-ink underline" onClick={() => setOpen(true)}>
        Editar
      </button>
    );

  return (
    <div className="flex flex-col items-end gap-2">
      <input className="field py-1 text-base" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Nome da parte" />
      <div className="flex gap-2">
        <button
          className="btn py-1 text-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await renamePart(partId, value);
              if (r.ok) setOpen(false);
              else toast(r.message);
            })
          }
        >
          Salvar
        </button>
        {!confirming ? (
          <button className="btn py-1 text-sm text-bad" onClick={() => setConfirming(true)}>
            Apagar
          </button>
        ) : (
          <button
            className="btn-primary bg-[var(--bad)] py-1 text-sm"
            disabled={pending}
            onClick={() => start(async () => void toast((await deletePart(partId)).message ?? ""))}
          >
            Apagar a parte e os assuntos?
          </button>
        )}
        <button className="py-1 text-sm text-muted underline" onClick={() => (setOpen(false), setConfirming(false))}>
          Fechar
        </button>
      </div>
    </div>
  );
}
