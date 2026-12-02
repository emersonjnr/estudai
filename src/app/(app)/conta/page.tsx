import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreditCard, Database, Settings, ShieldCheck, SlidersHorizontal, UserRound, type LucideIcon } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { getAccess } from "@/lib/data/access";
import { DEFAULT_NEW_CAP } from "@/domain/flash";
import { PageHero } from "@/components/page-hero";
import { ThemeToggle } from "@/components/theme-toggle";
import { A11yPanel } from "@/app/acessibilidade/a11y-panel";
import { NewCapPicker } from "../treinar/flash-ui";
import { DeleteAccountForm, SignOutButton } from "./account-ui";
import { EmailForm, PasswordForm, ProfileForm, Row, SignOutEverywhere } from "./settings-forms";

export const metadata: Metadata = { title: "Configurações" };

const SECTIONS: { id: string; title: string; hint: string; icon: LucideIcon }[] = [
  { id: "perfil", title: "Perfil", hint: "Nome, cidade e concurso", icon: UserRound },
  { id: "seguranca", title: "Segurança", hint: "E-mail e aparelhos", icon: ShieldCheck },
  { id: "preferencias", title: "Preferências", hint: "Tema, letra e estudo", icon: SlidersHorizontal },
  { id: "assinatura", title: "Assinatura", hint: "Seu plano", icon: CreditCard },
  { id: "dados", title: "Seus dados", hint: "Baixar ou excluir", icon: Database },
];

export default function ContaPage({ searchParams }: PageProps<"/conta">) {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Conta searchParams={searchParams} />
    </Suspense>
  );
}

const LEVEL: Record<string, string> = {
  gratis: "Período grátis",
  essencial: "Essencial",
  essencial_ia: "Essencial + IA+",
  leitura: "Modo leitura (sem plano)",
};

async function Conta({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const sec = SECTIONS.find((s) => s.id === sp.secao)?.id ?? "perfil";
  const { supabase, userId, email } = await requireUser();
  const [{ data: profile }, { data: current }, access] = await Promise.all([
    supabase.from("profiles").select("display_name, city, cards_new_cap, created_at").eq("user_id", userId).maybeSingle(),
    supabase.from("user_exams").select("title").eq("is_current", true).limit(1).maybeSingle(),
    getAccess(supabase, userId),
  ]);
  const name = (profile?.display_name as string | null) ?? "";
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();
  const since = profile?.created_at
    ? new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "America/Sao_Paulo" }).format(
        new Date(profile.created_at as string),
      )
    : null;
  const cap = profile ? ((profile.cards_new_cap as number | null) ?? null) : DEFAULT_NEW_CAP;
  const active = SECTIONS.find((s) => s.id === sec)!;

  return (
    <>
      <PageHero overlap eyebrow="Configurações" icon={Settings} title={name || "Sua conta"}>
        <span className="flex items-center gap-3">
          <span aria-hidden className="grid size-12 place-items-center rounded-2xl bg-white/10 text-xl font-extrabold">
            {initial}
          </span>
          <span className="flex flex-wrap gap-2">
            <span className="chip border-white/15 bg-white/5 break-all">{email}</span>
            {since && <span className="chip border-[color-mix(in_srgb,var(--marker)_60%,transparent)] text-[var(--marker)]">Desde {since}</span>}
          </span>
        </span>
      </PageHero>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <nav aria-label="Seções das configurações" className="paper-card flex flex-col gap-1 p-2">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                href={s.id === "perfil" ? "/conta" : `/conta?secao=${s.id}`}
                aria-current={sec === s.id ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl p-2.5 ${sec === s.id ? "bg-soft ring-1 ring-[var(--ink)]" : "hover:bg-soft"}`}
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${sec === s.id ? "bg-[var(--ink)] text-white" : "bg-soft"}`}>
                  <s.icon aria-hidden className="size-5" />
                </span>
                <span>
                  <b className="block text-sm">{s.title}</b>
                  <span className="text-xs text-muted">{s.hint}</span>
                </span>
              </Link>
            ))}
          </nav>
          {isAdminEmail(email) && (
            <Link href="/admin" className="paper-card flex flex-col gap-1 p-4 ring-1 ring-[var(--marker)]">
              <b>🛠️ Área do admin</b>
              <span className="text-xs text-muted">Revisar questões, radar, provas e acessos.</span>
            </Link>
          )}
        </div>

        <section className="paper-card" aria-labelledby="sec-t">
          <h2 id="sec-t" className="text-xl font-extrabold">
            {active.title}
          </h2>
          <p className="mb-2 text-sm text-muted">{active.hint}</p>

          {sec === "perfil" && (
            <>
              <ProfileForm name={name} city={(profile?.city as string | null) ?? ""} />
              <Row title="Concurso atual" hint="O edital que a Central, a Jornada e as Questões usam.">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-soft px-4 py-2">
                  <span className="min-w-0 truncate">{(current?.title as string | undefined) ?? "Nenhum"}</span>
                  <Link href="/concursos" className="shrink-0 text-sm font-semibold text-ink underline">
                    Trocar
                  </Link>
                </div>
              </Row>
            </>
          )}

          {sec === "seguranca" && (
            <>
              <PasswordForm email={email ?? ""} />
              <EmailForm email={email ?? ""} />
              <Row
                title="Aparelhos"
                hint="Se você entrou num computador emprestado, encerre todas as sessões. Depois é só entrar de novo com o código."
              >
                <div className="flex flex-col gap-2">
                  <SignOutButton />
                  <SignOutEverywhere />
                </div>
              </Row>
            </>
          )}

          {sec === "preferencias" && (
            <>
              <Row title="Tema" hint="Claro ou escuro. Vale neste aparelho.">
                <div className="rounded-xl bg-[var(--btn-dark)] p-1 text-white">
                  <ThemeToggle />
                </div>
              </Row>
              <Row title="Cards novos por dia" hint="As revisões vencidas entram sempre; o teto só segura as novas.">
                <NewCapPicker cap={cap} />
              </Row>
              <Row title="Tempo de estudo" hint="Quantos minutos em cada dia da semana. A Jornada é montada em cima disso.">
                <Link href="/jornada/tempo" className="btn w-full">
                  Ajustar meu tempo
                </Link>
              </Row>
              <div className="pt-4">
                <h3 className="mb-2 font-bold">Acessibilidade</h3>
                <A11yPanel />
              </div>
            </>
          )}

          {sec === "assinatura" && (
            <>
              <Row title="Seu plano" hint={access.level === "gratis" ? `Faltam ${access.trialDaysLeft} dias do período grátis.` : undefined}>
                <p className="rounded-xl bg-soft px-4 py-2 font-semibold">{LEVEL[access.level] ?? access.level}</p>
              </Row>
              <div className="pt-4">
                <Link href="/assinatura" className="btn-primary">
                  Ver planos e pagamentos
                </Link>
              </div>
            </>
          )}

          {sec === "dados" && (
            <>
              <Row title="Baixar meus dados" hint="Um arquivo com o seu edital, caderno, cards, sessões e simulados (LGPD).">
                <a href="/api/meus-dados" className="btn w-full">
                  ⬇️ Baixar meus dados
                </a>
              </Row>
              <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-[var(--bad)] p-4">
                <h3 className="font-bold text-bad">Excluir conta</h3>
                <p className="text-sm">
                  Apaga para sempre seu edital, caderno, cards, sessões, simulados e avisos. Se você tem assinatura, ela é cancelada antes. Isso não
                  tem volta: baixe seus dados antes, se quiser guardar.
                </p>
                <DeleteAccountForm />
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
