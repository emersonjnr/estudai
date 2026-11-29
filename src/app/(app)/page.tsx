import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";

export default function InicioPage() {
  return (
    <>
      <Suspense fallback={<p className="text-muted">Abrindo seu caderno…</p>}>
        <Hello />
      </Suspense>
      <section className="paper-card flex flex-col gap-2">
        <h2 className="text-xl font-bold">Estudo de hoje</h2>
        <p>
          Método Reverso: <span className="highlight">① questões</span>, ② análise dos erros e ③ micro-resumo no seu
          caderno.
        </p>
        <p className="text-sm text-muted">Em construção: Fase 1.</p>
      </section>
    </>
  );
}

async function Hello() {
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("user_id", userId).maybeSingle();
  const date = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date());

  return (
    <header>
      <h1 className="font-hand text-4xl text-ink">Oi, {profile?.display_name ?? "professora"}! 👋</h1>
      <p className="text-muted">{date}</p>
    </header>
  );
}
