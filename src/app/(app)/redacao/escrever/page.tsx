import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getEssayHome } from "@/lib/data/essays";
import { EssayEditor } from "./editor";

export const metadata: Metadata = { title: "Escrever redação" };

export default function EscreverPage({ searchParams }: PageProps<"/redacao/escrever">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo a folha…</p>}>
      <Escrever searchParams={searchParams} />
    </Suspense>
  );
}

async function Escrever({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const id = typeof sp.tema === "string" ? sp.tema : "";
  const { rules, themes, quota } = await getEssayHome();
  const theme = themes.find((t) => t.id === id);
  if (!rules || !theme) {
    return (
      <section className="paper-card flex flex-col gap-3">
        <p>Não encontrei esse tema.</p>
        <Link href="/redacao" className="btn-primary self-start">
          Ver os temas
        </Link>
      </section>
    );
  }
  return (
    <EssayEditor
      theme={theme}
      lines={rules.lines}
      label={rules.label}
      left={Math.max(0, quota.limit - quota.used)}
      limit={quota.limit}
      // Tempo de treino: ~1 hora para redação, ~25 min por discursiva.
      suggestedMinutes={rules.kind === "discursiva" ? 25 : 60}
    />
  );
}
