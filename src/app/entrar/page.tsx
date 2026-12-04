import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { CareerHub } from "./career-hub";

export const metadata: Metadata = { title: "Entrar" };

const STEPS = [
  { n: "1", t: "Escolha o concurso", d: "Santos, Praia Grande, SEDUC-SP, Banco do Brasil… ou uma trilha geral da carreira, se o edital ainda não saiu." },
  { n: "2", t: "Diga quanto tempo tem", d: "Uma hora na segunda, três no sábado? O plano se ajusta à sua semana e à data da prova." },
  { n: "3", t: "Siga o estudo do dia", d: "Aula, questões, revisões e flashcards já separados. Atrasou? O plano se refaz sozinho." },
];

const FEATURES = [
  { i: "🗺️", t: "Jornada até a prova", d: "Cronograma automático com revisões de 24h, 7 e 30 dias e simulado na reta final." },
  { i: "📝", t: "Questões no estilo da banca", d: "Provas reais da região misturadas com questões inéditas, com a explicação de cada uma." },
  { i: "🃏", t: "Flashcards que se repetem na hora certa", d: "Revisão espaçada (FSRS): o que você erra volta antes, o que você sabe espera mais." },
  { i: "👩‍🏫", t: "Aula guiada", d: "Assunto novo em partes curtas, com exemplo, pegadinhas e como já caiu na prova." },
  { i: "✍️", t: "Redação corrigida", d: "Pelos critérios do edital, parágrafo a parágrafo, com a nota de cada critério." },
  { i: "♿", t: "Feito para todo mundo", d: "Letra maior, alto contraste, leitura em voz alta e tempo extra no simulado." },
];

export default function EntrarPage() {
  return (
    <main id="conteudo" className="flex w-full flex-1 flex-col">
      {/* HERO */}
      <section className="landing-hero relative overflow-hidden text-white">
        <div aria-hidden className="landing-glow" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col px-6 pt-6 pb-16 md:pb-24">
          <nav aria-label="Atalhos" className="flex items-center justify-between gap-3">
            <span className="text-lg font-extrabold tracking-tight whitespace-nowrap sm:text-xl">
              Caderno de Estudos <span aria-hidden>✏️</span>
            </span>
            <div className="flex items-center gap-2">
              <Link href="/acessibilidade" className="rounded-full px-3 py-1.5 text-sm font-semibold text-white/85 underline-offset-4 hover:underline">
                <span aria-hidden>♿</span> <span className="hidden sm:inline">Acessibilidade</span>
              </Link>
              <a href="#entrar" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0b1626] shadow-lg transition hover:-translate-y-0.5">
                Entrar
              </a>
            </div>
          </nav>

          <div className="mt-10 grid items-center gap-12 md:mt-16 md:grid-cols-[1.15fr_1fr]">
            <div className="flex flex-col gap-6">
              <span className="w-fit rounded-full bg-white/12 px-3 py-1 text-sm font-semibold ring-1 ring-white/25 backdrop-blur">
                <span aria-hidden className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#3fc28a] align-middle" />
                30 dias grátis · sem cartão
              </span>
              <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
                Seu edital vira <span className="landing-marker">um plano</span> até o dia da prova.
              </h1>
              <p className="max-w-xl text-lg text-white/85 sm:text-xl">
                Você escolhe o concurso e diz quanto tempo tem. A gente monta o edital, o estudo de cada dia e o treino no estilo da banca, e mostra a sua
                evolução.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a href="#entrar" className="rounded-full bg-[var(--marker)] px-6 py-3.5 text-lg font-extrabold text-[#0b1626] shadow-xl transition hover:-translate-y-0.5">
                  Começar agora →
                </a>
                <a href="#como-funciona" className="rounded-full px-4 py-3 font-semibold text-white/90 underline underline-offset-4">
                  Como funciona
                </a>
              </div>
              <p className="text-sm text-white/70">Para professores da Baixada Santista e bancários de todo o Brasil.</p>
            </div>

            {/* Prévia do app */}
            <div aria-hidden className="relative mx-auto h-[430px] w-full max-w-md select-none sm:h-[380px]">
              <div className="landing-float absolute top-0 left-0 w-64 rounded-2xl bg-white p-4 text-[#0f1b2a] shadow-2xl" style={{ ["--r" as string]: "-4deg" }}>
                <p className="text-xs font-bold tracking-wide text-[#566274] uppercase">Prova de Santos em</p>
                <p className="mt-1 text-4xl font-extrabold text-[#1f4fd1]">
                  38 <span className="text-lg font-bold text-[#566274]">dias</span>
                </p>
                <div className="mt-3 h-2 rounded-full bg-[#eef2f7]">
                  <div className="h-2 w-[62%] rounded-full bg-[#1f4fd1]" />
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#566274]">62% do edital estudado</p>
              </div>

              <div className="landing-float absolute top-36 right-0 w-64 sm:top-24 rounded-2xl bg-white p-4 text-[#0f1b2a] shadow-2xl" style={{ ["--r" as string]: "3deg", animationDelay: "-2s" }}>
                <p className="text-sm font-extrabold">Estudo de hoje · 1h</p>
                <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#11825c] text-[10px] text-white">✓</span> Aula guiada: LDB
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#11825c] text-[10px] text-white">✓</span> 10 questões IBAM
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full border-2 border-[#e1e7ef]" /> Revisão de 7 dias: BNCC
                  </li>
                </ul>
              </div>

              <div className="landing-float absolute bottom-0 left-2 w-72 sm:left-6 rounded-2xl bg-white p-4 text-[#0f1b2a] shadow-2xl" style={{ ["--r" as string]: "-2deg", animationDelay: "-4s" }}>
                <p className="text-xs font-bold text-[#566274]">Prova real · IBAM · 2022</p>
                <p className="mt-1 text-sm font-semibold">Segundo Emilia Ferreiro, a escrita da criança passa por…</p>
                <div className="mt-2 rounded-xl bg-[color-mix(in_srgb,#11825c_14%,white)] px-3 py-1.5 text-sm font-bold text-[#11825c]">
                  Acertou! +1 no assunto 🎯
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" aria-labelledby="como-t" className="mx-auto w-full max-w-6xl scroll-mt-6 px-6 py-16">
        <h2 id="como-t" className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Três passos e você sabe o que estudar <span className="landing-marker-soft">hoje</span>
        </h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="paper-card flex flex-col gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--ink)] text-lg font-extrabold text-white">{s.n}</span>
              <b className="text-lg">{s.t}</b>
              <p className="text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* RECURSOS */}
      <section aria-labelledby="rec-t" className="bg-[var(--soft)] py-16">
        <div className="mx-auto w-full max-w-6xl px-6">
          <h2 id="rec-t" className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
            Tudo o que o seu estudo precisa, num lugar só
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.t} className="paper-card flex flex-col gap-1.5 transition hover:-translate-y-0.5">
                <span aria-hidden className="text-3xl">
                  {f.i}
                </span>
                <b className="text-lg leading-tight">{f.t}</b>
                <p className="text-muted">{f.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CARREIRAS + LOGIN */}
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6 py-16">
        <CareerHub />

        <section id="entrar" aria-labelledby="entrar-t" className="paper-card mx-auto flex w-full max-w-md scroll-mt-6 flex-col gap-3 ring-2 ring-[var(--ink)]">
          <h2 id="entrar-t" className="text-xl font-bold">
            Entrar ou criar conta
          </h2>
          <p className="-mt-1 text-sm text-muted">Os primeiros 30 dias são grátis. Depois, a partir de R$ 29,99 por mês.</p>
          <LoginForm />
        </section>
      </section>

      <footer className="border-t border-[var(--rule)] px-6 py-8 text-center text-sm text-muted">
        Caderno de Estudos · feito na Baixada Santista ·{" "}
        <Link href="/acessibilidade" className="underline">
          Acessibilidade
        </Link>
      </footer>
    </main>
  );
}
