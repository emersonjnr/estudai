import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { A11yPanel } from "./a11y-panel";
import { ExtraTimeForm } from "./extra-time-form";

export const metadata: Metadata = { title: "Acessibilidade" };

/** Pública: dá para ajustar antes mesmo de entrar. O tempo adicional do simulado só aparece para quem está logado. */
export default function AcessibilidadePage() {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 p-3 sm:p-5">
      <header>
        <Link href="/" className="font-semibold text-ink underline">
          ← Voltar
        </Link>
        <h1 className="font-hand text-4xl text-ink">Acessibilidade</h1>
        <p className="text-lg">Deixe o app do jeito que fica melhor para você. Vale neste aparelho e muda na hora.</p>
      </header>
      <A11yPanel />
      <Suspense fallback={null}>
        <ExtraTime />
      </Suspense>
      <section className="paper-card flex flex-col gap-2 text-sm">
        <h2 className="text-lg font-bold">Outras ajudas</h2>
        <ul className="list-inside list-disc">
          <li>
            Use o botão <b>🔊 Ouvir</b> nos cards, nas explicações e no simulado para escutar o texto.
          </li>
          <li>O app funciona com leitor de tela (TalkBack, VoiceOver) e com teclado (Tab para navegar).</li>
          <li>Pelo navegador, dá para instalar o app na tela inicial do celular.</li>
        </ul>
        {process.env.NEXT_PUBLIC_CONTACT_EMAIL && (
          <p>
            Encontrou alguma barreira? Conte para a gente: isso é prioridade.{" "}
            <a className="text-ink underline" href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}?subject=Acessibilidade`}>
              Enviar e-mail
            </a>
          </p>
        )}
      </section>
    </main>
  );
}

async function ExtraTime() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: p } = await supabase.from("profiles").select("extra_time_minutes").eq("user_id", userId).maybeSingle();
  return <ExtraTimeForm current={p?.extra_time_minutes ?? 0} />;
}
