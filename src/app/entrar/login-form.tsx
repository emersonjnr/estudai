"use client";

import { useActionState, useState } from "react";
import { sendLoginEmail, signInWithPassword, verifyLoginCode, type LoginState } from "./actions";

export function LoginForm() {
  const [sendState, sendAction, sending] = useActionState<LoginState, FormData>(sendLoginEmail, null);
  const [codeState, codeAction, checking] = useActionState<LoginState, FormData>(verifyLoginCode, null);
  const [restart, setRestart] = useState(false);
  const [mode, setMode] = useState<"codigo" | "senha">("codigo");
  const [pwState, pwAction, signing] = useActionState<LoginState, FormData>(signInWithPassword, null);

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

  const tabs = (
    <div role="tablist" aria-label="Como entrar" className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
      {(
        [
          ["codigo", "Código no e-mail"],
          ["senha", "E-mail e senha"],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={mode === id}
          onClick={() => setMode(id)}
          className={`rounded-lg px-3 py-2 text-sm font-bold ${mode === id ? "bg-[var(--card,white)] shadow" : "text-muted"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (mode === "senha") {
    return (
      <form action={pwAction} className="flex flex-col gap-3">
        {tabs}
        <label className="flex flex-col gap-1 font-semibold">
          Seu e-mail
          <input name="email" type="email" inputMode="email" autoComplete="username" required placeholder="voce@exemplo.com" className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Senha
          <input name="password" type="password" autoComplete="current-password" required className="field" />
        </label>
        <button type="submit" className="btn-primary" disabled={signing}>
          {signing ? "Entrando…" : "Entrar"}
        </button>
        {pwState && !pwState.ok && (
          <p role="alert" className="note-err">
            {pwState.message}
          </p>
        )}
        <p className="text-sm text-muted">
          Esqueceu ou ainda não tem senha?{" "}
          <button type="button" className="text-ink underline" onClick={() => setMode("codigo")}>
            Entre com o código
          </button>{" "}
          e crie a senha em Configurações → Segurança. Você continua conectado neste aparelho.
        </p>
      </form>
    );
  }

  return (
    <form action={(fd) => (setRestart(false), sendAction(fd))} className="flex flex-col gap-3">
      {tabs}
      <label className="flex flex-col gap-1 font-semibold">
        Seu e-mail
        <input name="email" type="email" inputMode="email" autoComplete="email" required placeholder="voce@exemplo.com" className="field" />
      </label>
      <button type="submit" className="btn-primary" disabled={sending}>
        {sending ? "Enviando…" : "Receber código para entrar"}
      </button>
      <p className="text-sm text-muted">Mandamos um código para o seu e-mail. Se já criou uma senha, use “E-mail e senha”.</p>
      {sendState && !sendState.ok && (
        <p role="alert" className="note-err">
          {sendState.message}
        </p>
      )}
    </form>
  );
}
