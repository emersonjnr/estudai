import Link from "next/link";
import type { LucideIcon } from "lucide-react";

const ART = {
  azul: "from-[#14305a] to-[#0b1626]",
  verde: "from-[#0f5a45] to-[#0b1f1c]",
  roxo: "from-[#3b2a7a] to-[#130f2a]",
  ambar: "from-[#7a4a0c] to-[#22160a]",
  teal: "from-[#0f5a63] to-[#0b1c20]",
  rosa: "from-[#6e1d4f] to-[#260b1a]",
} as const;

/**
 * Cartão de ferramenta da Central: arte com ícone e nome em destaque, título, texto, número e botão.
 * A arte é só decoração (o título de verdade é o h3).
 */
export function ToolCard({
  href,
  icon: Icon,
  art,
  artLabel,
  title,
  text,
  metric,
  cta,
  badge,
}: {
  href: string;
  icon: LucideIcon;
  art: keyof typeof ART;
  artLabel: string;
  title: string;
  text: string;
  metric?: string;
  cta: string;
  badge?: string;
}) {
  return (
    <article className="paper-card flex flex-col gap-3 p-3">
      <div aria-hidden className={`relative flex h-32 items-end overflow-hidden rounded-xl bg-gradient-to-br p-3 ${ART[art]}`}>
        <Icon className="absolute -top-3 -right-3 size-28 text-white/10" strokeWidth={1.5} />
        <Icon className="absolute top-3 left-3 size-8 text-[var(--marker)]" />
        {badge && <span className="absolute top-3 right-3 rounded-md bg-[var(--marker)] px-2 py-0.5 text-xs font-bold text-black">{badge}</span>}
        <span className="text-2xl leading-none font-extrabold tracking-tight text-white uppercase">{artLabel}</span>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm text-muted">{text}</p>
        {metric && <p className="text-sm font-semibold text-ink">{metric}</p>}
      </div>
      <Link href={href} className="btn-dark w-full text-sm">
        {cta}
      </Link>
    </article>
  );
}
