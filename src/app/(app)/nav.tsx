"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  BookMarked,
  BookOpenCheck,
  CircleHelp,
  ClipboardCheck,
  Compass,
  CreditCard,
  Layers,
  LayoutGrid,
  LogOut,
  Settings,
  FileClock,
  FileUp,
  GraduationCap,
  Radar,
  Shield,
  UserCheck,
  ListChecks,
  PenLine,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOutAction } from "./conta/actions";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Rótulo curto da barra de baixo (celular). */
  short?: string;
}

const MAIN: Item[] = [
  {
    href: "/",
    label: "Central de estudos",
    short: "Central",
    icon: LayoutGrid,
  },
];
const TOOLS: Item[] = [
  { href: "/jornada", label: "Jornada", icon: Compass },
  { href: "/questoes", label: "Questões", icon: CircleHelp },
  { href: "/provas", label: "Provas anteriores", icon: FileClock },
  {
    href: "/edital",
    label: "Meu Edital",
    short: "Edital",
    icon: BookOpenCheck,
  },
  { href: "/base", label: "Cursos base", icon: GraduationCap },
  { href: "/treinar", label: "Flashcards", short: "Cards", icon: Layers },
  {
    href: "/simulado",
    label: "Simulados",
    short: "Simulado",
    icon: ClipboardCheck,
  },
  { href: "/redacao", label: "Redação", icon: PenLine },
  { href: "/concursos", label: "Meus concursos", icon: Trophy },
];
const ACCOUNT: Item[] = [
  { href: "/assinatura", label: "Assinatura", icon: CreditCard },
  { href: "/acessibilidade", label: "Acessibilidade", icon: Accessibility },
  { href: "/conta", label: "Configurações", short: "Conta", icon: Settings },
];
const ADMIN: Item[] = [
  { href: "/admin", label: "Painel do admin", icon: Shield },
  { href: "/admin/provas", label: "Provas e editais", icon: FileUp },
  { href: "/admin/materiais", label: "Materiais", icon: BookMarked },
  { href: "/admin/provas-anteriores", label: "Provas anteriores", icon: FileClock },
  { href: "/admin/questoes", label: "Revisar questões", icon: ListChecks },
  { href: "/admin/radar", label: "Radar de editais", icon: Radar },
  { href: "/admin/acessos", label: "Acessos", icon: UserCheck },
];

const isActive = (path: string | null, href: string, exact = false) =>
  path != null && (href === "/" || exact ? path === href : path.startsWith(href));

function NavItem({ item, path, exact = false }: { item: Item; path: string | null; exact?: boolean }) {
  const on = isActive(path, item.href, exact);
  return (
    <li>
      <Link href={item.href} aria-current={on ? "page" : undefined} className="nav-link">
        <item.icon aria-hidden className="size-5 shrink-0" />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}

export interface SidebarUser {
  name: string | null;
  email: string | null;
  admin: boolean;
}

/** Menu lateral do computador (escuro, fixo). No celular quem navega é a TabBar. */
export function Sidebar({ user }: { user: SidebarUser | null }) {
  return <SidebarView user={user} path={usePathname()} />;
}

/** Sem hooks: serve de fallback estático enquanto a URL e o usuário não estão disponíveis. */
export function SidebarView({ user, path }: { user: SidebarUser | null; path: string | null }) {
  const initial = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();
  return (
    <aside className="sidebar sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] w-64 shrink-0 flex-col rounded-3xl p-4 lg:flex" aria-label="Menu">
      <Link href="/" className="mb-6 flex flex-col items-center gap-0.5 pt-3 text-center">
        <span className="text-xl font-extrabold tracking-[0.18em]">CADERNO</span>
        <span className="eyebrow hero-muted tracking-[0.3em]">de estudos</span>
      </Link>
      <nav className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto" aria-label="Seções">
        <ul className="flex flex-col gap-1">
          {MAIN.map((i) => (
            <NavItem key={i.href} item={i} path={path} />
          ))}
        </ul>
        <div>
          <p className="eyebrow hero-muted mb-1 px-3">Ferramentas</p>
          <ul className="flex flex-col gap-1">
            {TOOLS.map((i) => (
              <NavItem key={i.href} item={i} path={path} />
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow hero-muted mb-1 px-3">Conta</p>
          <ul className="flex flex-col gap-1">
            {ACCOUNT.map((i) => (
              <NavItem key={i.href} item={i} path={path} />
            ))}
          </ul>
        </div>
        {user?.admin && (
          <div>
            <p className="eyebrow mb-1 px-3 text-[var(--marker)]">Administração</p>
            <ul className="flex flex-col gap-1">
              {ADMIN.map((i) => (
                <NavItem key={i.href} item={i} path={path} exact={i.href === "/admin"} />
              ))}
            </ul>
          </div>
        )}
      </nav>
      <div className="mt-3 flex flex-col gap-1 border-t border-white/10 pt-3">
        <ThemeToggle />
        {user && (
          <div className="flex items-center gap-3 px-3 py-2">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--ink)] font-bold text-white">
              {initial}
            </span>
            <span className="min-w-0 text-sm">
              <b className="block truncate">{user.name || "Você"}</b>
              <span className="hero-muted block truncate text-xs">{user.email}</span>
            </span>
          </div>
        )}
        <form action={signOutAction}>
          <button className="nav-link w-full">
            <LogOut aria-hidden className="size-5 shrink-0" />
            <span>Sair</span>
          </button>
        </form>
      </div>
    </aside>
  );
}

const TAB_ITEMS: Item[] = [MAIN[0], TOOLS[0], TOOLS[1], TOOLS[3], ACCOUNT[2]]; // Central, Jornada, Questões, Cards, Conta

export function TabBar() {
  return <TabBarView path={usePathname()} />;
}

/** Barra de baixo do celular. Sem hooks: serve de fallback estático. */
export function TabBarView({ path }: { path: string | null }) {
  return (
    <nav aria-label="Abas" className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--rule)] bg-card lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TAB_ITEMS.map((t) => {
          const on = isActive(path, t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2.5 text-xs font-bold ${on ? "text-ink" : "text-muted"}`}
              >
                <span className={`grid h-8 w-12 place-items-center rounded-full ${on ? "bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]" : ""}`}>
                  <t.icon aria-hidden className="size-5" />
                </span>
                {t.short ?? t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
