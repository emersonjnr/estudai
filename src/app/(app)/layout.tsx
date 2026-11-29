import { TabBar } from "./tab-bar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 pb-28">{children}</main>
      <TabBar />
    </>
  );
}
