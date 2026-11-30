"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Cliente do navegador (chave pública; a RLS e os links temporários protegem o que ele pode fazer). */
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
