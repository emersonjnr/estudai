"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, null);

  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 font-semibold">
        Seu e-mail
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="voce@exemplo.com"
          className="field"
        />
      </label>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Enviando…" : "Receber link para entrar"}
      </button>
      <p className="text-sm text-muted">Sem senha: mandamos um link para o seu e-mail.</p>
      {state && (
        <p role="status" className={state.ok ? "note-ok" : "note-err"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
