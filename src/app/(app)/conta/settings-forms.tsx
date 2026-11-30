"use client";

import { useActionState } from "react";
import { changeEmailAction, saveProfileAction, setPasswordAction, signOutEverywhereAction, type SettingsResult } from "./actions";

function Note({ state }: { state: SettingsResult }) {
  if (!state) return null;
  return (
    <p role="status" className={state.ok ? "note-ok" : "note-err"}>
      {state.message}
    </p>
  );
}

/** Uma linha de configuração: título e explicação à esquerda, controle à direita. */
export function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-b border-[var(--rule)] py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:max-w-xs">
        <b className="block">{title}</b>
        {hint && <span className="text-sm text-muted">{hint}</span>}
      </div>
      <div className="sm:w-80">{children}</div>
    </div>
  );
}

export function ProfileForm({ name, city }: { name: string; city: string }) {
  const [state, action, pending] = useActionState<SettingsResult, FormData>(saveProfileAction, null);
  return (
    <form action={action} className="flex flex-col">
      <Row title="Nome" hint="É como o app chama você.">
        <input
          name="name"
          defaultValue={name}
          maxLength={60}
          className="field w-full py-2 text-base"
          placeholder="Seu primeiro nome"
          autoComplete="given-name"
        />
      </Row>
      <Row title="Cidade" hint="Ajuda a mostrar os concursos da sua região.">
        <input
          name="city"
          defaultValue={city}
          maxLength={80}
          className="field w-full py-2 text-base"
          placeholder="ex.: Santos"
          autoComplete="address-level2"
        />
      </Row>
      <div className="flex flex-col gap-2 pt-4">
        <button className="btn-primary self-start" disabled={pending}>
          {pending ? "Salvando…" : "Salvar perfil"}
        </button>
        <Note state={state} />
      </div>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<SettingsResult, FormData>(changeEmailAction, null);
  return (
    <form action={action} className="flex flex-col">
      <Row title="E-mail atual" hint="Você entra com ele: com a sua senha ou com um código enviado para ele.">
        <p className="rounded-xl bg-soft px-4 py-2 break-all">{email}</p>
      </Row>
      <Row title="Trocar o e-mail" hint="Mandamos um link para o endereço novo; a troca vale depois que você confirmar.">
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          className="field w-full py-2 text-base"
          placeholder="novo@email.com"
          autoComplete="email"
        />
      </Row>
      <div className="flex flex-col gap-2 pt-4">
        <button className="btn self-start" disabled={pending}>
          {pending ? "Enviando…" : "Pedir a troca de e-mail"}
        </button>
        <Note state={state} />
      </div>
    </form>
  );
}

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<SettingsResult, FormData>(setPasswordAction, null);
  return (
    <form action={action} className="flex flex-col">
      {/* E-mail escondido: ajuda o navegador a salvar a senha junto com o login certo. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <Row title="Senha" hint="Crie uma senha para entrar sem esperar o código no e-mail. O código continua valendo se esquecer.">
        <input
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className="field w-full py-2 text-base"
          placeholder="Nova senha (8+ letras e números)"
        />
      </Row>
      <Row title="Repita a senha">
        <input
          name="confirm"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className="field w-full py-2 text-base"
        />
      </Row>
      <div className="flex flex-col gap-2 pt-4">
        <button className="btn self-start" disabled={pending}>
          {pending ? "Salvando…" : "Salvar senha"}
        </button>
        <Note state={state} />
      </div>
    </form>
  );
}

export function SignOutEverywhere() {
  return (
    <form action={signOutEverywhereAction}>
      <button className="btn w-full">Sair de todos os aparelhos</button>
    </form>
  );
}
