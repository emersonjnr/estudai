import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { PLANS, type PlanId } from "@/lib/billing/plans";
import { GrantForm, RevokeButton } from "./grant-form";

export default function AcessosPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Acessos />
    </Suspense>
  );
}

const br = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "");

async function Acessos() {
  const { db } = await requireAdmin();
  const { data: grants } = await db
    .from("subscriptions")
    .select("id, user_id, plan, status, paid_until, note, created_at")
    .eq("provider", "CORTESIA")
    .order("created_at", { ascending: false })
    .limit(50);
  // E-mails das pessoas (lista de usuários do Auth).
  const emails = new Map<string, string>();
  const { data: users } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  users.users.forEach((u) => emails.set(u.id, u.email ?? ""));

  return (
    <>
      <nav>
        <Link href="/admin" className="font-semibold text-ink underline">
          ← Admin
        </Link>
      </nav>
      <h1 className="font-hand text-3xl text-ink">Liberar acesso (cortesia)</h1>
      <p className="text-sm text-muted">
        Para parceiros, professoras que ajudam a revisar, testes. Funciona igual a uma assinatura paga, sem cobrança, até a data
        escolhida.
      </p>
      <GrantForm />
      <section className="paper-card flex flex-col gap-2">
        <h2 className="font-bold">Cortesias</h2>
        {!grants?.length && <p className="text-sm text-muted">Nenhuma ainda.</p>}
        <ul className="flex flex-col gap-2">
          {grants?.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--rule)] p-2 text-sm">
              <span>
                <b>{emails.get(g.user_id) ?? g.user_id}</b> · {PLANS[g.plan as PlanId].name} · até {br(g.paid_until)}
                {g.status === "CANCELADA" ? " · revogada" : ""}
                {g.note ? <span className="block text-muted">{g.note}</span> : null}
              </span>
              {g.status !== "CANCELADA" && <RevokeButton id={g.id} />}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
