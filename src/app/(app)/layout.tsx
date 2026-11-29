import Link from "next/link";
import { Suspense } from "react";
import { TabBar, TabBarView } from "./tab-bar";
import { AccessBanner } from "./access-banner";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main id="conteudo" className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 pb-28">
        <nav aria-label="Atalhos" className="-mb-2 flex justify-end gap-1">
          <Link href="/acessibilidade" className="rounded-lg px-2 py-1 text-sm font-semibold text-ink underline">
            <span aria-hidden>♿</span> Acessibilidade
          </Link>
          <Link href="/conta" className="rounded-lg px-2 py-1 text-sm font-semibold text-ink underline">
            <span aria-hidden>👤</span> Minha conta
          </Link>
        </nav>
        <Suspense fallback={null}>
          <AccessBanner />
        </Suspense>
        {children}
      </main>
      <Suspense fallback={<TabBarView path={null} />}>
        <TabBar />
      </Suspense>
    </>
  );
}
