import { Suspense } from "react";
import { TabBar, TabBarView } from "./tab-bar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 pb-28">{children}</main>
      <Suspense fallback={<TabBarView path={null} />}>
        <TabBar />
      </Suspense>
    </>
  );
}
