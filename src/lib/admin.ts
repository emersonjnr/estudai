import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/supabase/server";
import { log } from "@/lib/log";

/** Admins: e-mails em ADMIN_EMAILS (separados por vírgula). Quem não é admin recebe 404 (não revela que a área existe). */
export async function requireAdmin() {
  const u = await requireUser();
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!u.email || !admins.includes(u.email.toLowerCase())) {
    log.warn("admin.denied", { user: u.userId });
    notFound();
  }
  return { ...u, db: createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } }) };
}
