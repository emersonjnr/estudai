import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { DeleteAccountForm, SignOutButton } from "./account-ui";
import { Settings } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Minha conta" };

export default function ContaPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Conta />
    </Suspense>
  );
}

async function Conta() {
  const { email } = await requireUser();
  return (
    <>
      <PageHero eyebrow="Conta" icon={Settings} title="Minha conta" subtitle="Seu acesso, seus dados e preferências." />
      <section className="paper-card flex flex-col gap-3">
        <p>
          Você entrou como <b>{email ?? "—"}</b>.
        </p>
        <SignOutButton />
        <p className="text-sm text-muted">Para entrar com outro e-mail, saia e entre de novo com o outro endereço.</p>
      </section>

      {isAdminEmail(email) && (
        <section className="paper-card flex flex-col gap-2 border-2 border-[var(--ink)]">
          <h2 className="text-lg font-bold">Área do admin</h2>
          <p className="text-sm text-muted">Revisar questões, radar de editais, liberar acessos e painel.</p>
          <Link href="/admin" className="btn-primary self-start">
            🛠️ Abrir o admin
          </Link>
        </section>
      )}

      <section className="paper-card flex flex-col gap-2">
        <h2 className="text-lg font-bold">Assinatura e dados</h2>
        <Link href="/assinatura" className="btn self-start">
          Minha assinatura
        </Link>
        <a href="/api/meus-dados" className="btn self-start">
          ⬇️ Baixar meus dados
        </a>
        <Link href="/acessibilidade" className="btn self-start">
          ♿ Acessibilidade
        </Link>
      </section>

      <section className="paper-card flex flex-col gap-2 border-2 border-[var(--bad)]">
        <h2 className="text-lg font-bold text-bad">Excluir conta</h2>
        <p className="text-sm">
          Apaga para sempre seu edital, caderno, cards, sessões, simulados e avisos. Se você tem assinatura, ela é cancelada antes. Isso não tem
          volta: baixe seus dados antes, se quiser guardar.
        </p>
        <DeleteAccountForm />
      </section>
    </>
  );
}
