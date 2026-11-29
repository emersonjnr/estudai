import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { getAccess } from "@/lib/data/access";

/** Aviso discreto: últimos dias do período grátis ou modo leitura. */
export async function AccessBanner() {
  const { supabase, userId } = await requireUser();
  const a = await getAccess(supabase, userId);
  if (a.level === "gratis" && a.trialDaysLeft > 7) return null;
  if (a.level === "essencial" || a.level === "essencial_ia") return null;
  const text =
    a.level === "leitura"
      ? "📖 Modo leitura: seu período grátis acabou. Assine para voltar a estudar."
      : `🎁 Faltam ${a.trialDaysLeft} dia${a.trialDaysLeft === 1 ? "" : "s"} do seu período grátis.`;
  return (
    <Link href="/assinatura" className={`block rounded-xl p-3 text-sm font-semibold ${a.level === "leitura" ? "note-err" : "bg-marker text-black"}`}>
      {text} <span className="underline">Ver planos →</span>
    </Link>
  );
}
