import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { CareerHub } from "./career-hub";

export const metadata: Metadata = { title: "Entrar" };

export default function EntrarPage() {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-6">
      <nav aria-label="Atalhos" className="flex justify-end">
        <Link href="/acessibilidade" className="rounded-lg px-2 py-1 text-sm font-semibold text-ink underline">
          <span aria-hidden>♿</span> Acessibilidade
        </Link>
      </nav>
      <header className="flex flex-col gap-2 pt-4">
        <h1 className="font-hand text-5xl text-ink">Caderno de Estudos ✏️</h1>
        <p className="text-xl font-semibold">O seu hub de estudos para concursos públicos.</p>
        <p className="text-lg">
          Você escolhe a carreira e o concurso. A gente monta o edital, o plano até a prova e o treino do dia no estilo da
          banca, e mostra a sua evolução.
        </p>
      </header>

      <CareerHub />

      <section id="entrar" aria-labelledby="entrar-t" className="paper-card mx-auto flex w-full max-w-md scroll-mt-6 flex-col gap-3">
        <h2 id="entrar-t" className="text-xl font-bold">
          Entrar ou criar conta
        </h2>
        <LoginForm />
      </section>
    </main>
  );
}
