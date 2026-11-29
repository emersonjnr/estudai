import { Suspense } from "react";
import { TabBar, TabBarView } from "./tab-bar";
import { AccessBanner } from "./access-banner";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 pb-28">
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
