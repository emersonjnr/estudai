"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { addPart, addTopic, deletePart, moveEditalItem, renamePart, setPlanOrder } from "@/lib/data/actions";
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

/** Setas para subir/descer uma parte ou um assunto na ordem de estudo. */
export function MoveButtons({
  kind,
  id,
  label,
  first,
  last,
}: {
  kind: "parte" | "assunto";
  id: string;
  label: string;
  first: boolean;
  last: boolean;
}) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const move = (dir: -1 | 1) =>
    start(async () => {
      const r = await moveEditalItem(kind, id, dir);
      if (!r.ok) toast(r.message);
    });
  return (
    <span className="flex shrink-0 gap-1">
      <button type="button" className="btn px-2 py-1" disabled={pending || first} onClick={() => move(-1)} aria-label={`Subir ${label}`}>
        <ArrowUp aria-hidden className="size-4" />
      </button>
      <button type="button" className="btn px-2 py-1" disabled={pending || last} onClick={() => move(1)} aria-label={`Descer ${label}`}>
        <ArrowDown aria-hidden className="size-4" />
      </button>
    </span>
  );
}

/** Como a Jornada usa a ordem das partes. */
export function PlanOrderChoice({ value }: { value: "peso" | "minha" }) {
  const [v, setV] = useState(value);
  const [pending, start] = useTransition();
  const toast = useToast();
  const opts = [
    ["peso", "Equilibrado pelo peso da prova (recomendado)", "Todo dia um pouco de cada parte; as que valem mais pontos aparecem mais."],
    ["minha", "Na minha ordem", "Termina uma parte antes de começar a próxima, na ordem abaixo. Se o tempo não der, as últimas ficam de fora."],
  ] as const;
  return (
    <fieldset className="flex flex-col gap-2" disabled={pending}>
      <legend className="mb-1 font-bold">Como a Jornada distribui as partes</legend>
      {opts.map(([id, title, text]) => (
        <label
          key={id}
          className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${v === id ? "border-[var(--ink)] bg-soft" : "border-[var(--rule)]"}`}
        >
          <input
            type="radio"
            name="plan_order"
            value={id}
            checked={v === id}
            className="mt-1 size-4"
            onChange={() =>
              start(async () => {
                setV(id);
                const r = await setPlanOrder(id);
                if (!r.ok) {
                  setV(value);
                  toast(r.message);
                } else toast("Ordem salva. A Jornada já foi refeita.");
              })
            }
          />
          <span>
            <b className="block">{title}</b>
            <span className="text-sm text-muted">{text}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
