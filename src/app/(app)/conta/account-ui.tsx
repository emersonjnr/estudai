"use client";

import { useActionState, useState } from "react";
import { deleteAccountAction, signOutAction, type DeleteResult } from "./actions";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button className="btn">Sair desta conta</button>
    </form>
  );
}

export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<DeleteResult, FormData>(deleteAccountAction, null);
  if (!open)
    return (
      <button className="self-start text-sm font-semibold text-bad underline" onClick={() => setOpen(true)}>
        Quero excluir minha conta
      </button>
    );
  return (
    <form action={action} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-semibold">
        Digite EXCLUIR para confirmar
        <input name="confirm" className="field" autoComplete="off" required />
      </label>
      <div className="flex gap-2">
        <button className="btn-primary flex-1 bg-[var(--bad)] text-white" disabled={pending}>
          {pending ? "Excluindo…" : "Excluir minha conta para sempre"}
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
      {state && !state.ok && (
        <p role="alert" className="note-err">
          {state.message}
        </p>
      )}
    </form>
  );
}
