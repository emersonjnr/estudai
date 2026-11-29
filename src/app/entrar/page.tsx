import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function EntrarPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-hand text-4xl text-ink">Caderno de Estudos ✏️</h1>
        <p className="text-lg">
          Seu edital, seu plano até a prova e o treino do dia no estilo da banca. Feito para concursos de professor na
          Baixada Santista.
        </p>
      </header>
      <section className="paper-card">
        <LoginForm />
      </section>
    </main>
  );
}
