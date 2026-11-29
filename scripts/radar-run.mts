/** Roda o radar uma vez (o mesmo que o cron diário). Grátis: não usa IA. `npm run radar` */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
const { runRadar } = await import("../src/radar/run");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const r = await runRadar(db);
console.log(r);
const { data } = await db.from("radar_items").select("external_id, title, region_match, teacher_match, situation, cargos").eq("region_match", true).order("external_id");
for (const i of data ?? []) console.log(` ${i.external_id} | ${i.teacher_match ? "PROFESSOR" : "outros   "} | ${i.situation ?? "?"} | ${i.title} | ${(i.cargos as string[]).length} cargos`);
