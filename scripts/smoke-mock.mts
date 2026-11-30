/**
 * Teste de ponta a ponta: simulado + cortesia + cota de IA, no Supabase real.
 * Cria aluno e questões de teste temporários e APAGA tudo no final.
 *
 *   npm run smoke:mock
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local" });

const { startMock, answerItem, finishMock, loadMock, MockError } = await import("../src/lib/data/mock");
const { getAccessFor } = await import("../src/lib/data/access-core");
const { checkQuota, monthStartISO } = await import("../src/domain/quota");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};

const TAG = `smoke-${Date.now()}`;
const email = `${TAG}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created, error: cErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (cErr) throw cErr;
const uid = created.user.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });

try {
  // Edital do catálogo (Praia Grande, conferido: 10/10/20 questões, pesos 1/3/3, 3 horas, sem data de prova)
  const { data: pg } = await user.from("exams").select("id").eq("slug", "praia-grande-2026-003-professor-adjunto-i").single();
  await user.rpc("create_user_exam_from_catalog", { p_exam_id: pg!.id, p_exam_date: null });
  const { data: parts } = await user.from("user_parts").select("name, weight, user_topics(topic_id)").order("sort");
  const { data: ibam } = await admin.from("exam_boards").select("id").eq("slug", "ibam").single();

  // 8 questões aprovadas de teste: 3 de LP (peso 1), 2 de Pedagógicos (peso 3), 3 de CE (peso 3). Gabarito sempre na A (índice 0).
  const plan: [number, number][] = [[0, 3], [1, 2], [2, 3]];
  const rows = plan.flatMap(([pi, n]) =>
    Array.from({ length: n }, (_, k) => ({
      origin: "ia",
      board_id: ibam!.id,
      topic_id: (parts![pi].user_topics as { topic_id: string }[])[k].topic_id,
      stem: `[TESTE ${TAG}] questão ${pi}-${k}`,
      options: ["certa", "errada 1", "errada 2", "errada 3"],
      correct_index: 0,
      explanation: "teste",
      status: "aprovada",
      content_hash: `${TAG}-${pi}-${k}`,
    })),
  );
  const ins = await admin.from("questions").insert(rows);
  check("questões aprovadas de teste criadas", !ins.error, ins.error?.message);

  const leak = await user.from("questions").select("correct_index").limit(1);
  check("aluno NÃO lê o gabarito das questões", !!leak.error, leak.error?.message ?? "leu!");

  const et = await user.from("profiles").update({ extra_time_minutes: 60 }).eq("user_id", uid);
  check("aluno salva o próprio tempo adicional", !et.error, et.error?.message);
  const mockId = await startMock(user, uid);
  const taking = await loadMock(uid, mockId);
  // Prova de 180 min para 40 questões → 8 questões = 36 min, + 20% (8 de 40) dos 60 min de tempo adicional = 48 min.
  check("tempo adicional proporcional no simulado", taking?.mock.duration_minutes === 48, `${taking?.mock.duration_minutes} min`);
  check("simulado montado com as 8 questões disponíveis", taking?.items.length === 8, `${taking?.items.length} itens, faltaram ${taking?.mock.shortfall}`);
  check("durante a prova não vai gabarito para a tela", taking!.items.every((i) => i.correctIndex === null));
  const { data: rawItems } = await user.from("mock_exam_items").select("correct").eq("mock_exam_id", mockId);
  check("itens não têm 'correct' antes de entregar", (rawItems ?? []).every((i) => i.correct === null));

  // Acerta só as de CE (peso 3) e uma de LP.
  for (const it of taking!.items) {
    const chosen = it.part.includes("Específicos") || (it.part.includes("Portuguesa") && it.position === 1) ? 0 : 1;
    await answerItem(uid, mockId, it.position, chosen);
  }
  const lpFirst = taking!.items.find((i) => i.position === 1)!.part.includes("Portuguesa");
  await finishMock(uid, mockId);
  await finishMock(uid, mockId); // 2ª entrega não recalcula
  const done = await loadMock(uid, mockId);
  const r = done!.mock.result as { points: number; maxPoints: number };
  const expected = 3 * 3 + (lpFirst ? 1 : 0);
  check("nota com pesos do edital", r.points === expected && r.maxPoints === 3 * 1 + 2 * 3 + 3 * 3, `${r.points}/${r.maxPoints} (esperado ${expected}/18)`);
  check("depois de entregar, mostra o gabarito comentado", done!.items.every((i) => i.correctIndex === 0));
  const { count: attempts } = await admin.from("question_attempts").select("id", { count: "exact", head: true }).eq("user_id", uid);
  check("respostas viram histórico (pontos fracos / já vistas)", attempts === 8, `${attempts}`);

  let blocked = "";
  try {
    await startMock(user, uid);
  } catch (e) {
    blocked = e instanceof MockError ? e.message : String(e);
  }
  check("período grátis: só 1 simulado", blocked.includes("1 simulado"), blocked);

  // Cortesia do admin → vira "assinante"
  await admin.from("subscriptions").insert({ user_id: uid, plan: "essencial", status: "ATIVA", provider: "CORTESIA", value_cents: 0, paid_until: "2099-12-31" });
  const acc = await getAccessFor(user, uid);
  check("cortesia libera o plano", acc.level === "essencial", acc.level);
  const second = await startMock(user, uid).catch((e) => (e as Error).message);
  check("com cortesia faz outro simulado", /^[0-9a-f-]{36}$/.test(second), second);

  // Cota: Essencial não inclui redação; IA básica conta o uso do mês
  await admin.from("ai_usage").insert(Array.from({ length: 3 }, () => ({ user_id: uid, task: "me_explica", model: "teste", ok: true })));
  const { count: used } = await user
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .in("task", ["conferir_resposta", "me_explica"])
    .eq("ok", true)
    .gte("created_at", monthStartISO());
  check("uso de IA do mês é contado pelo aluno (RLS)", used === 3, `${used}`);
  check("Essencial: redação bloqueada (IA+)", checkQuota(acc.level, "redacao", 0).reason === "nao_incluso");
} catch (e) {
  failures++;
  console.log("✗ erro inesperado:", (e as Error).message);
} finally {
  await admin.auth.admin.deleteUser(uid);
  await admin.from("questions").delete().like("content_hash", `${TAG}-%`);
  console.log("(aluno e questões de teste apagados)");
}
console.log(failures ? `\n${failures} FALHA(S)` : "\nTUDO OK");
process.exit(failures ? 1 : 0);
