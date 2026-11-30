import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Faixa escura do topo das páginas: rótulo pequeno, título grande, subtítulo e um lado direito opcional
 * (contagem regressiva, botões). Com `overlap`, o bloco seguinte sobe por cima da faixa (ver .hero-overlap no CSS).
 */
export function PageHero({
  eyebrow,
  icon: Icon,
  title,
  subtitle,
  aside,
  children,
  overlap = false,
}: {
  eyebrow?: string;
  icon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  overlap?: boolean;
}) {
  return (
    <section className={`hero ${overlap ? "hero-overlap" : ""}`}>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow && (
            <p className="eyebrow flex items-center gap-2 text-[color-mix(in_srgb,var(--marker)_85%,white)]">
              {Icon && <Icon aria-hidden className="size-4" />}
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <p className="hero-muted max-w-2xl">{subtitle}</p>}
          {children && <div className="mt-1 flex flex-wrap gap-2">{children}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </section>
  );
}

/** Selo pequeno dentro da faixa escura. */
export function HeroChip({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "warn" }) {
  return (
    <span
      className={`chip ${tone === "warn" ? "border-[color-mix(in_srgb,var(--marker)_60%,transparent)] bg-[color-mix(in_srgb,var(--marker)_12%,transparent)]" : "border-white/15 bg-white/5"}`}
    >
      {children}
    </span>
  );
}
