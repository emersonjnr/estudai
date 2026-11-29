/**
 * Chamado pela Vercel Cron 1x por dia (vercel.json). A Vercel envia "Authorization: Bearer <CRON_SECRET>".
 */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { runRadar } from "@/radar/run";
import { log } from "@/lib/log";

export const maxDuration = 60;

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!authorized(req.headers.get("authorization"))) {
    log.warn("radar.cron_unauthorized", {});
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const report = await runRadar(db);
  return NextResponse.json({ ok: report.errors.length === 0, report });
}
