import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { greetingName } from "@/domain/names";
import { Sidebar, SidebarView, TabBar, TabBarView } from "./nav";
import { AccessBanner } from "./access-banner";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1">
      <Suspense fallback={<SidebarView user={null} path={null} />}>
        <SidebarWithUser />
      </Suspense>
      <main id="conteudo" className="flex min-w-0 flex-1 flex-col px-3 pt-3 pb-28 sm:px-5 lg:pb-10 lg:pl-2">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5">
          <Suspense fallback={null}>
            <AccessBanner />
          </Suspense>
          {children}
        </div>
      </main>
      <Suspense fallback={<TabBarView path={null} />}>
        <TabBar />
      </Suspense>
    </div>
  );
}

async function SidebarWithUser() {
  const { supabase, userId, email } = await requireUser();
  const { data } = await supabase.from("profiles").select("display_name").eq("user_id", userId).maybeSingle();
  return (
    <Sidebar
      user={{
        name: greetingName(data?.display_name as string | null),
        email: email ?? null,
        admin: isAdminEmail(email),
      }}
    />
  );
}
