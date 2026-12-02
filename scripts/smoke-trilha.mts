/**
 * Teste de ponta a ponta das trilhas gerais, no Supabase real: aluno temporário estuda a trilha de PEB I, avança num
 * assunto (status, caderno, card) e depois troca por um edital real (substituir) → o progresso vai junto nos assuntos em
 * comum. APAGA o aluno no final.
 *
 *   npx tsx scripts/smoke-trilha.mts
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local", quiet: true });

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};
const email = `smoke-trilha-${Date.now()}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created, error: cErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (cErr) throw cErr;
const uid = created.user.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });
try {
  const { data: trilha } = await user.from("exams").select("id, kind, exam_parts(count)").eq("slug", "trilha-professor-peb-i").single();
  check("aluno vê a trilha no catálogo", trilha?.kind === "trilha");
  const r1 = await user.rpc("create_user_exam_from_catalog", { p_exam_id: trilha!.id, p_exam_date: null });
  check("trilha montada no edital do aluno", !r1.error, r1.error?.message);
  const { data: t1 } = await user
    .from("user_topics")
    .select("id, topic_id, sort, user_parts!inner(user_exam_id)")
    .eq("user_parts.user_exam_id", r1.data);
  check("assuntos em ordem (do mais cobrado)", (t1 ?? []).length > 50 && (t1 ?? []).every((t) => t.sort != null), `${t1?.length} assuntos`);

  // Um assunto que também está no edital de Praia Grande.
  const { data: pg } = await user.from("exams").select("id").eq("slug", "praia-grande-2026-003-professor-adjunto-i").single();
  const { data: pgTopics } = await admin.from("exam_topics").select("topic_id").eq("exam_id", pg!.id);
  const pgSet = new Set((pgTopics ?? []).map((t) => t.topic_id));
  const shared = (t1 ?? []).find((t) => pgSet.has(t.topic_id));
  check("trilha e edital têm assuntos em comum", !!shared);
  await user.from("user_topics").update({ status: "revisar", rev_24h: true, first_session_on: "2026-11-20" }).eq("id", shared!.id);
  await user.from("notes").insert({ user_topic_id: shared!.id, html: "<p>minha anotação</p>" });
  const card = await user
    .from("cards")
    .insert({ user_topic_id: shared!.id, type: "flash", question: "Pergunta?", answer: "Resposta." })
    .select("id")
    .single();
  check("card criado na trilha", !card.error, card.error?.message);

  // Assunto equivalente: cadastrado de um jeito na trilha e de outro no edital (ex.: ECA).
  const trilhaIds = new Set((t1 ?? []).map((t) => t.topic_id));
  const { data: al } = await user
    .from("topic_aliases")
    .select("topic_id, same_as")
    .in("topic_id", [...pgSet]);
  const eq = (al ?? []).find((a) => trilhaIds.has(a.same_as));
  check("há assunto equivalente entre trilha e edital", !!eq);
  if (eq)
    await user
      .from("user_topics")
      .update({ status: "dominado" })
      .eq("id", (t1 ?? []).find((t) => t.topic_id === eq.same_as)!.id);

  const r2 = await user.rpc("create_user_exam_from_catalog", { p_exam_id: pg!.id, p_exam_date: null, p_keep_others: false });
  check("troca para o edital real", !r2.error, r2.error?.message);
  const { data: t2 } = await user
    .from("user_topics")
    .select("id, status, rev_24h, first_session_on, user_parts!inner(user_exam_id)")
    .eq("user_parts.user_exam_id", r2.data)
    .eq("topic_id", shared!.topic_id)
    .single();
  check("status e revisões vieram junto", t2?.status === "revisar" && t2.rev_24h && t2.first_session_on === "2026-11-20");
  const { data: n2 } = await user.from("notes").select("html").eq("user_topic_id", t2!.id).maybeSingle();
  check("caderno veio junto", n2?.html === "<p>minha anotação</p>");
  const { data: c2 } = await user.from("cards").select("id").eq("id", card.data!.id).single();
  const { data: cMoved } = await user.from("cards").select("user_topic_id").eq("id", c2!.id).single();
  check("card foi para o edital novo (o antigo foi arquivado)", cMoved?.user_topic_id === t2!.id);
  if (eq) {
    const { data: te } = await user
      .from("user_topics")
      .select("status, user_parts!inner(user_exam_id)")
      .eq("user_parts.user_exam_id", r2.data)
      .eq("topic_id", eq.topic_id)
      .single();
    check("progresso vai junto também no assunto equivalente", te?.status === "dominado");
  }
  const { data: others } = await user
    .from("user_topics")
    .select("status, user_parts!inner(user_exam_id)")
    .eq("user_parts.user_exam_id", r2.data)
    .neq("topic_id", shared!.topic_id)
    .neq("topic_id", eq?.topic_id ?? shared!.topic_id)
    .neq("status", "nao");
  check("assuntos não estudados continuam zerados", (others ?? []).length === 0);
  const { data: exs } = await user.from("user_exams").select("active, exam_id");
  check(
    "trilha arquivada, edital novo ativo",
    (exs ?? []).filter((e) => e.active).length === 1 && (exs ?? []).find((e) => e.active)?.exam_id === pg!.id,
  );
} finally {
  await admin.auth.admin.deleteUser(uid);
  console.log(failures ? `\n${failures} falha(s).` : "\nTudo certo (aluno de teste apagado).");
  process.exit(failures ? 1 : 0);
}
