"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Início", icon: "🏠" },
  { href: "/edital", label: "Meu Edital", icon: "📒" },
  { href: "/treinar", label: "Treinar", icon: "🃏" },
  { href: "/simulado", label: "Simulado", icon: "📝" },
] as const;

export function TabBar() {
  return <TabBarView path={usePathname()} />;
}

/** Sem hooks: serve de fallback estático enquanto a URL não está disponível. */
export function TabBarView({ path }: { path: string | null }) {
  return (
    <nav aria-label="Abas" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-[var(--rule)] bg-card">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {TABS.map((t) => {
          const active = path != null && (t.href === "/" ? path === "/" : path.startsWith(t.href));
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-3 text-sm font-bold ${active ? "text-ink" : "text-muted"}`}
              >
                <span aria-hidden className="text-2xl">{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
