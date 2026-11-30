/**
 * Teste de ponta a ponta contra o Supabase de verdade (permissões + RLS + funções).
 * Cria 2 alunos temporários, faz o fluxo do app como aluno A, confere que B não vê nada de A,
 * e APAGA os dois no final (os dados somem em cascata).
 *
 *   npm run smoke
 */
import { config } from "dotenv";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { reviewCard } from "../src/domain/srs";
config({ path: ".env.local" });

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};

async function tempUser(tag: string) {
  const email = `smoke-${tag}-${Date.now()}@example.com`;
  const password = `Smoke-${crypto.randomUUID()}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error(`createUser: ${error.message}`);
  const client = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const s = await client.auth.signInWithPassword({ email, password });
  if (s.error) throw new Error(`signIn: ${s.error.message}`);
  return { id: data.user.id, client };
}

async function run(a: { id: string; client: SupabaseClient }, b: { id: string; client: SupabaseClient }) {
  const db = a.client;

  const prof = await db.from("profiles").select("user_id").eq("user_id", a.id).maybeSingle();
  check("perfil criado no cadastro (trigger)", !!prof.data, prof.error?.message);

  const cat = await db
    .from("exams")
    .select("id, slug, situation, positions!inner(careers!inner(slug))")
    .eq("positions.careers.slug", "educacao");
  check("catálogo visível para aluno logado", (cat.data?.length ?? 0) >= 1, cat.error?.message ?? `${cat.data?.length} editais`);
  const pg = cat.data?.find((e) => e.slug === "praia-grande-2026-003-professor-adjunto-i");
  check("Praia Grande no catálogo", !!pg);

  const rpc = await db.rpc("create_user_exam_from_catalog", { p_exam_id: pg?.id ?? cat.data?.[0]?.id, p_exam_date: null });
  check("onboarding: criar Meu Edital do catálogo", !rpc.error && !!rpc.data, rpc.error?.message);

  const parts = await db.from("user_parts").select("id, name").eq("user_exam_id", rpc.data);
  const topics = await db.from("user_topics").select("id, title, user_parts!inner(user_exam_id)").eq("user_parts.user_exam_id", rpc.data);
  check("partes copiadas (edital conferido: LP, Pedagógicos e Legislação, Específicos)", parts.data?.length === 3, parts.error?.message ?? `${parts.data?.length}`);
  const { count: catalogTopics } = await db.from("exam_topics").select("topic_id", { count: "exact", head: true }).eq("exam_id", pg?.id ?? "");
  check("assuntos copiados (todos os do catálogo)", !!catalogTopics && topics.data?.length === catalogTopics, topics.error?.message ?? `${topics.data?.length} de ${catalogTopics}`);
  const topicId = topics.data?.[0]?.id;

  const add = await db.from("user_topics").insert({ user_part_id: parts.data?.[0]?.id, title: "Assunto do teste" }).select("id").single();
  check("adicionar assunto", !add.error, add.error?.message);

  const note = await db.from("notes").upsert({ user_topic_id: topicId, html: "<p>teste</p>" }, { onConflict: "user_topic_id" });
  check("salvar caderno", !note.error, note.error?.message);

  const card = await db.from("cards").insert({ user_topic_id: topicId, type: "flash", question: "P?", answer: "R" }).select("id, srs").single();
  check("criar card", !card.error, card.error?.message);

  const out = await reviewCard(card.data?.srs ?? null, "acertei");
  const upd = await db.from("cards").update({ srs: out.srs, due: out.due.toISOString() }).eq("id", card.data?.id);
  const rev = await db.from("card_reviews").insert({ card_id: card.data?.id, grade: "acertei" });
  check("treinar: gravar revisão FSRS", !upd.error && !rev.error, upd.error?.message ?? rev.error?.message);

  const back = await db.from("cards").select("srs").eq("id", card.data?.id).single();
  const again = await reviewCard(back.data?.srs, "errei");
  check("estado FSRS volta do banco e continua funcionando", again.repeatToday && !!again.due);

  const ses = await db.from("study_sessions").insert({ user_topic_id: topicId, steps_done: [true, true, false], questions_count: 15, correct_count: 11 });
  check("concluir sessão do Método Reverso", !ses.error, ses.error?.message);

  const manual = await db.rpc("create_manual_user_exam", { p_title: "Edital manual do teste", p_exam_date: null });
  check("onboarding: edital manual", !manual.error, manual.error?.message);

  // Carreira Bancários (BB): visível ao aluno e a prova soma 100 pontos (edital 2022)
  const bb = await db.from("exams").select("id, exam_parts(questions_count, weight), positions!inner(careers!inner(slug))").eq("slug", "bb-2022-escriturario-agente-comercial").maybeSingle();
  const pontos = ((bb.data?.exam_parts ?? []) as { questions_count: number; weight: number }[]).reduce((t, p) => t + p.questions_count * Number(p.weight), 0);
  const questoes = ((bb.data?.exam_parts ?? []) as { questions_count: number }[]).reduce((t, p) => t + p.questions_count, 0);
  check("BB visível para o aluno, 70 questões e 100 pontos", !!bb.data && questoes === 70 && pontos === 100, `${questoes} questões, ${pontos} pontos`);

  // Vários concursos
  const activeCount = async () => (await db.from("user_exams").select("id", { count: "exact", head: true }).eq("active", true)).count;
  check("substituir: só 1 concurso na lista", (await activeCount()) === 1);
  const addExam = await db.rpc("create_user_exam_from_catalog", { p_exam_id: pg?.id ?? cat.data?.[0]?.id, p_exam_date: null, p_keep_others: true });
  check("período grátis: estudar 2 concursos ao mesmo tempo", !addExam.error && (await activeCount()) === 2, addExam.error?.message);
  const { data: list } = await db.from("user_exams").select("id, is_current").eq("active", true).order("created_at");
  const sw = await db.rpc("switch_user_exam", { p_id: list![0].id });
  const { data: cur } = await db.from("user_exams").select("id").eq("is_current", true);
  check("trocar o concurso aberto", !sw.error && cur?.length === 1 && cur[0].id === list![0].id, sw.error?.message);
  const arch = await db.rpc("archive_user_exam", { p_id: list![0].id });
  const { data: cur2 } = await db.from("user_exams").select("id").eq("is_current", true);
  check("arquivar o aberto abre o outro", !arch.error && (await activeCount()) === 1 && cur2?.[0]?.id === list![1].id, arch.error?.message);
  await admin.from("subscriptions").insert({ user_id: a.id, plan: "essencial", status: "ATIVA", provider: "CORTESIA", value_cents: 0, paid_until: "2099-12-31" });
  const over = await db.rpc("create_manual_user_exam", { p_title: "Excedente", p_exam_date: null, p_keep_others: true });
  check("Essencial: o banco barra o 2º concurso (limite do plano)", !!over.error?.message.includes("limite_editais"), over.error?.message ?? "deixou!");

  // Isolamento: B não vê nada de A
  const leaks = await Promise.all(
    ["user_exams", "user_parts", "user_topics", "notes", "cards", "card_reviews", "study_sessions"].map(async (t) => {
      const { count } = await b.client.from(t).select("*", { count: "exact", head: true });
      return [t, count ?? 0] as const;
    }),
  );
  check("RLS: aluno B não enxerga dados do aluno A", leaks.every(([, c]) => c === 0), leaks.filter(([, c]) => c).map(([t, c]) => `${t}=${c}`).join(", "));

  const steal = await b.client.from("cards").update({ question: "hackeado" }).eq("id", card.data?.id).select("id");
  check("RLS: aluno B não altera card do aluno A", (steal.data?.length ?? 0) === 0);

  const src = await db.from("source_questions").select("id").limit(1);
  check("base regional bloqueada para aluno", !!src.error || (src.data?.length ?? 0) === 0, src.error ? "negado ✔" : "");
}

const a = await tempUser("a");
const b = await tempUser("b");
try {
  await run(a, b);
} catch (e) {
  failures++;
  console.log("✗ erro inesperado:", (e as Error).message);
} finally {
  await admin.auth.admin.deleteUser(a.id);
  await admin.auth.admin.deleteUser(b.id);
  console.log("(alunos temporários apagados)");
}
console.log(failures ? `\n${failures} FALHA(S)` : "\nTUDO OK");
process.exit(failures ? 1 : 0);
