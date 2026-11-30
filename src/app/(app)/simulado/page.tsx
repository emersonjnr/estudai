import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { getAccess } from "@/lib/data/access";
import { canStartMock } from "@/domain/quota";
import { daysBetween, todayISO } from "@/domain/study";
import { StartMockButton } from "./start-button";
import { ClipboardCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export default function SimuladoPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando simulados…</p>}>
      <Simulados />
    </Suspense>
  );
}

async function Simulados() {
  const { supabase, userId } = await requireUser();
  const [access, { data: mocks }, { data: ue }] = await Promise.all([
    getAccess(supabase, userId),
    supabase.from("mock_exams").select("id, title, status, started_at, result, shortfall").order("created_at", { ascending: false }).limit(20),
    supabase.from("user_exams").select("exam_date").eq("is_current", true).limit(1).maybeSingle(),
  ]);
  const days = ue?.exam_date ? daysBetween(todayISO(), ue.exam_date) : null;
  const rule = canStartMock(access.level, days != null && days >= 0 ? days : null, mocks?.length ?? 0);
  const open = mocks?.find((m) => m.status === "em_andamento");

  return (
    <>
      <PageHero
        eyebrow="Simulados"
        icon={ClipboardCheck}
        title="Prova no formato do seu edital"
        subtitle="Mesmo número de questões por parte, pesos, tempo e nota mínima. Só questões inéditas e revisadas."
      />

      {open ? (
        <Link href={`/simulado/${open.id}`} className="btn-primary text-center">
          Continuar o simulado em andamento →
        </Link>
      ) : rule.allowed ? (
        <StartMockButton />
      ) : (
        <div className="paper-card flex flex-col gap-2">
          <p>{rule.reason}</p>
          {access.level !== "essencial" && access.level !== "essencial_ia" && (
            <Link href="/assinatura" className="btn self-start">
              Ver planos
            </Link>
          )}
        </div>
      )}

      {!!mocks?.length && (
        <section className="paper-card flex flex-col gap-2" aria-labelledby="hist">
          <h2 id="hist" className="text-lg font-bold">
            Seus simulados
          </h2>
          <ul className="flex flex-col gap-2">
            {mocks.map((m) => {
              const r = m.result as {
                pct: number;
                passed: boolean | null;
              } | null;
              return (
                <li key={m.id}>
                  <Link href={`/simulado/${m.id}`} className="flex justify-between rounded-xl border-2 border-[var(--rule)] p-3">
                    <span>
                      {new Date(m.started_at).toLocaleDateString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })}
                      {m.status === "em_andamento" ? " · em andamento" : ""}
                    </span>
                    {r && <b className={r.passed === false ? "text-bad" : "text-good"}>{String(r.pct).replace(".", ",")}%</b>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
