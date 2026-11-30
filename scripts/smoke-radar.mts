/**
 * Teste de ponta a ponta do radar (sem tocar no site real): uma fonte de TESTE com páginas falsas.
 * Concurso de TESTE próprio (nunca um concurso real: avisaria alunos de verdade). Aluno temporário estuda esse
 * concurso → aparece uma retificação nova → ele recebe 1 aviso (e só 1).
 * Tudo criado aqui é apagado no final.   npm run smoke:radar
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });
const { runRadar } = await import("../src/radar/run");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};

const TAG = `smoke-radar-${Date.now()}`;
const NUM = String(Date.now()); // o site real usa id numérico
const BASE = "https://fake.example";
const enc = (s: string) => new Uint8Array(Buffer.from(s, "latin1"));
let docs = [`<a data-astv="01- Edital de Abertura" href="${BASE}/${TAG}/edital.pdf">x</a>`];
const pages: Record<string, () => string> = {
  [`${BASE}/lista`]: () =>
    `<li class="item"><a href="/informacoes/${NUM}/"><h3>PRAIA GRANDE - CONCURSO PÚBLICO Nº 999/2026</h3></a><p class="tipo">Concurso Público</p>Inscrições de <b>01/12/2026</b> a <b>20/12/2026</b></li>`,
  [`${BASE}/informacoes/${NUM}/`]: () =>
    `<h3>PRAIA GRANDE - CONCURSO PÚBLICO Nº 999/2026</h3><p class="situacaoConcurso"><b>Situação:</b> Em andamento</p><table><tr><td>PROFESSOR ADJUNTO I</td></tr></table>${docs.join("")}`,
};
const fakeFetch = async (url: string) => {
  const p = pages[url];
  if (!p) throw new Error(`sem página falsa para ${url}`);
  return enc(p());
};

const { data: src } = await admin.from("radar_sources").insert({ slug: TAG, name: "Fonte de teste", kind: "ibam", config: { base: BASE, lists: ["/lista"] } }).select("id").single();
const email = `${TAG}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
const uid = created.user!.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });

try {
  // Concurso de teste isolado (copia órgão/banca/cargo de um real só para cumprir as chaves).
  const { data: base } = await admin.from("exams").select("organization_id, board_id, position_id").eq("slug", "praia-grande-2026-003-professor-adjunto-i").single();
  const { data: pg } = await admin.from("exams").insert({ ...base, slug: TAG, title: `Concurso de teste ${TAG}`, published: true }).select("id").single();
  await user.rpc("create_user_exam_from_catalog", { p_exam_id: pg!.id, p_exam_date: null });

  const r1 = await runRadar(admin, fakeFetch, 0, TAG);
  const { data: item } = await admin.from("radar_items").select("id, region_match, teacher_match, situation").eq("source_id", src!.id).single();
  check("1ª rodada: detecta concurso novo da Baixada, de professor", r1.newItems === 1 && !!item?.region_match && !!item?.teacher_match, JSON.stringify(r1));

  // Admin vincula ao concurso do catálogo (documentos antigos entram sem aviso)
  await admin.from("radar_items").update({ exam_id: pg!.id, status: "cadastrado" }).eq("id", item!.id);
  await admin.from("exam_documents").update({ exam_id: pg!.id, notified_at: new Date().toISOString() }).eq("radar_item_id", item!.id);

  // Sai uma retificação
  docs = [...docs, `<a data-astv="2- RETIFICAÇÃO DO EDITAL" href="${BASE}/${TAG}/retificacao.pdf">x</a>`];
  const r2 = await runRadar(admin, fakeFetch, 0, TAG);
  check("2ª rodada: documento novo vira aviso só para quem estuda o concurso", r2.newDocuments === 1 && r2.notified === 1, JSON.stringify(r2));

  const { data: notes } = await user.from("notifications").select("id, title, body, link").is("read_at", null);
  const mine = (notes ?? []).filter((n) => n.link?.includes(TAG));
  check("aluno vê o aviso com link para a retificação", mine.length === 1 && mine[0].body!.includes("RETIFICAÇÃO"), mine[0]?.body ?? "nenhum");

  const r3 = await runRadar(admin, fakeFetch, 0, TAG);
  const { data: again } = await user.from("notifications").select("id").like("link", `%${TAG}%`);
  check("3ª rodada sem novidade: não avisa de novo", r3.newDocuments === 0 && again?.length === 1, JSON.stringify(r3));

  const { data: docsSeen } = await user.from("exam_documents").select("label").eq("exam_id", pg!.id).like("url", `%${TAG}%`);
  check("aluno vê os documentos oficiais do concurso", docsSeen?.length === 2, `${docsSeen?.length}`);

  const read = await user.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", mine[0].id).select("id");
  check("aluno marca o aviso como lido", (read.data?.length ?? 0) === 1, read.error?.message);
  const hack = await user.from("notifications").update({ title: "hack" }).eq("id", mine[0].id);
  check("aluno NÃO altera o texto do aviso", !!hack.error, hack.error?.message ?? "alterou!");

  // Site mudou de formato → erro registrado na fonte, sem quebrar
  pages[`${BASE}/lista`] = () => "<html>nada aqui</html>";
  const r4 = await runRadar(admin, fakeFetch, 0, TAG);
  const { data: srcRow } = await admin.from("radar_sources").select("last_error").eq("id", src!.id).single();
  check("site mudou de formato: o admin vê o erro da fonte", r4.errors.length === 1 && !!srcRow?.last_error, srcRow?.last_error ?? "");
} catch (e) {
  failures++;
  console.log("✗ erro inesperado:", (e as Error).message);
} finally {
  await admin.from("notifications").delete().like("link", `%${TAG}%`);
  await admin.from("exam_documents").delete().like("url", `%${TAG}%`);
  await admin.from("radar_sources").delete().eq("id", src!.id);
  await admin.auth.admin.deleteUser(uid);
  await admin.from("exams").delete().eq("slug", TAG);
  console.log("(concurso, fonte, documentos, avisos e aluno de teste apagados)");
}
console.log(failures ? `\n${failures} FALHA(S)` : "\nTUDO OK");
process.exit(failures ? 1 : 0);
