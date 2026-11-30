import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Admin />
    </Suspense>
  );
}

async function Admin() {
  const { db } = await requireAdmin();
  const monthStart = new Date(new Date().toISOString().slice(0, 8) + "01T03:00:00Z").toISOString();
  const [{ count: users }, { count: paying }, { count: courtesy }, { count: toReview }, { data: bank }, { data: usage }] = await Promise.all([
    db.from("profiles").select("user_id", { count: "exact", head: true }),
    db.from("subscriptions").select("id", { count: "exact", head: true }).eq("provider", "ASAAS").in("status", ["ATIVA", "ATRASADA"]),
    db.from("subscriptions").select("id", { count: "exact", head: true }).eq("provider", "CORTESIA").eq("status", "ATIVA"),
    db.from("questions").select("id", { count: "exact", head: true }).eq("status", "em_revisao"),
    db.from("question_bank_by_board").select("banca, questoes_reais, ineditas_aprovadas, ineditas_em_revisao").order("banca"),
    db.from("ai_usage").select("task, cost_usd, ok").gte("created_at", monthStart),
  ]);
  const cost = (usage ?? []).reduce((s, u) => s + Number(u.cost_usd ?? 0), 0);
  const fails = (usage ?? []).filter((u) => !u.ok).length;

  return (
    <>
      <h1 className="font-hand text-4xl text-ink">Admin</h1>
      <section className="grid grid-cols-2 gap-3">
        {[
          ["Alunos", users],
          ["Assinantes", paying],
          ["Cortesias ativas", courtesy],
          ["Questões para revisar", toReview],
          ["IA no mês (US$)", cost.toFixed(2)],
          ["Falhas de IA no mês", fails],
        ].map(([label, value]) => (
          <div key={String(label)} className="paper-card">
            <p className="text-3xl font-bold">{value ?? 0}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </section>
      <div className="grid gap-2">
        <Link href="/admin/questoes" className="btn-primary text-center">
          Revisar questões ({toReview ?? 0})
        </Link>
        <Link href="/admin/provas" className="btn text-center">
          📄 Provas e editais (PDF)
        </Link>
        <Link href="/admin/materiais" className="btn text-center">
          📚 Materiais (fontes das questões)
        </Link>
        <Link href="/admin/provas-anteriores" className="btn text-center">
          🗂️ Provas anteriores (revisar respostas)
        </Link>
        <Link href="/admin/radar" className="btn text-center">
          🔎 Radar de editais
        </Link>
        <Link href="/admin/acessos" className="btn text-center">
          Liberar acesso (cortesia)
        </Link>
      </div>
      <section className="paper-card">
        <h2 className="mb-2 font-bold">Banco de questões por banca</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th>Banca</th>
              <th>Reais</th>
              <th>Aprovadas</th>
              <th>Em revisão</th>
            </tr>
          </thead>
          <tbody>
            {(bank ?? []).map((b) => (
              <tr key={b.banca}>
                <td>{b.banca}</td>
                <td>{b.questoes_reais}</td>
                <td>{b.ineditas_aprovadas}</td>
                <td>{b.ineditas_em_revisao}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
