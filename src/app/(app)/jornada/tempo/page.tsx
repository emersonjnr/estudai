import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SlidersHorizontal } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { weekFromProfile } from "@/domain/plan";
import { PageHero } from "@/components/page-hero";
import { WeekEditor } from "./week-editor";

export const metadata: Metadata = { title: "Meu tempo de estudo" };

export default function TempoPage() {
  return (
    <>
      <Link href="/jornada" className="font-semibold text-ink underline">
        ← Voltar para a jornada
      </Link>
      <PageHero
        overlap
        eyebrow="Jornada"
        icon={SlidersHorizontal}
        title="Seu tempo de estudo"
        subtitle="O cronograma inteiro é montado em cima disso."
      />
      <Suspense fallback={<p className="paper-card text-muted">Carregando…</p>}>
        <Editor />
      </Suspense>
    </>
  );
}

async function Editor() {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("profiles").select("hours_per_day, study_weekdays, week_minutes").eq("user_id", userId).maybeSingle();
  const week =
    (data?.week_minutes as number[] | null)?.length === 7
      ? (data!.week_minutes as number[])
      : weekFromProfile((data?.hours_per_day as number | null) ?? null, (data?.study_weekdays as number[] | null) ?? null);
  return <WeekEditor initial={week} />;
}
