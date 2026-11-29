"use client";

import { useActionState, useState } from "react";
import { sendLoginEmail, verifyLoginCode, type LoginState } from "./actions";

export function LoginForm() {
  const [sendState, sendAction, sending] = useActionState<LoginState, FormData>(sendLoginEmail, null);
  const [codeState, codeAction, checking] = useActionState<LoginState, FormData>(verifyLoginCode, null);
  const [restart, setRestart] = useState(false);

  const state = codeState ?? sendState;
  const onCodeStep = !restart && state?.step === "code";

  if (onCodeStep) {
    return (
      <form action={codeAction} className="flex flex-col gap-3">
        <p className="note-ok">
          {sendState?.message} Ele traz um <b>código de 6 números</b> e um link. Use o que for mais fácil.
        </p>
        <input type="hidden" name="email" value={state.email} />
        <label className="flex flex-col gap-1 font-semibold">
          Código que chegou no e-mail
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={8}
            required
            autoFocus
            placeholder="000000"
            className="field text-center font-mono text-2xl tracking-[0.4em]"
          />
        </label>
        <button type="submit" className="btn-primary" disabled={checking}>
          {checking ? "Conferindo…" : "Entrar"}
        </button>
        {codeState && !codeState.ok && (
          <p role="alert" className="note-err">
            {codeState.message}
          </p>
        )}
        <p className="text-sm text-muted">
          Enviado para <b>{state.email}</b>. Não chegou? Olhe o spam ou{" "}
          <button type="button" className="text-ink underline" onClick={() => setRestart(true)}>
            peça de novo
          </button>
          .
        </p>
      </form>
    );
  }

  return (
    <form action={(fd) => (setRestart(false), sendAction(fd))} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 font-semibold">
        Seu e-mail
        <input name="email" type="email" inputMode="email" autoComplete="email" required placeholder="voce@exemplo.com" className="field" />
      </label>
      <button type="submit" className="btn-primary" disabled={sending}>
        {sending ? "Enviando…" : "Receber código para entrar"}
      </button>
      <p className="text-sm text-muted">Sem senha: mandamos um código para o seu e-mail.</p>
      {sendState && !sendState.ok && (
        <p role="alert" className="note-err">
          {sendState.message}
        </p>
      )}
    </form>
  );
}
