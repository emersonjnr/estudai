/**
 * Teste de ponta a ponta da redação, no Supabase real e com a IA de verdade (centavos): aluno temporário no BB TI,
 * tema do catálogo, correção pelos critérios do edital, grava e lê de volta pela RLS do aluno. APAGA o aluno no final.
 *
 *   AI_MODE=prod npx tsx --conditions=react-server scripts/smoke-redacao.mts
 */
import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local", quiet: true });
const { runTask } = await import("../src/ai/client");
const corr = await import("../src/ai/prompts/corrigir-redacao");
const { essayRules, estimateLines, finalScore, wordCount } = await import("../src/domain/essay");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const admin = createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
let failures = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
};
const TEXTO = `A inteligência artificial vem transformando o atendimento bancário no Brasil. Ferramentas automáticas respondem dúvidas, analisam pedidos e funcionam o dia inteiro, o que agiliza a vida de muitos clientes. Contudo, conciliar essa eficiência com um atendimento de qualidade exige cuidados, sobretudo com a transparência das decisões e com a possibilidade de falar com uma pessoa.

Em primeiro lugar, a automação traz ganhos evidentes. Um assistente virtual resolve em segundos operações simples, como segunda via de boleto ou consulta de saldo, e libera os funcionários para casos mais complexos. Dessa forma, o banco reduz filas e custos, e o cliente economiza tempo.

Por outro lado, decisões automatizadas podem falhar justamente nos casos que fogem do padrão. Um idoso com pouca familiaridade digital, ou um cliente cujo pedido de crédito foi negado sem explicação, fica sem saber a quem recorrer. Quando os critérios não são claros, a confiança na instituição diminue e a tecnologia, que deveria aproximar, acaba afastando.

Portanto, é preciso que os bancos combinem inovação e responsabilidade. Isso inclue explicar de forma simples como as decisões são tomadas, garantir um canal rápido de atendimento humano e revisar periodicamente os sistemas para evitar erros e discriminações. Assim, a inteligência artificial poderá ampliar a eficiência sem abrir mão do respeito ao cliente.`;

const email = `smoke-redacao-${Date.now()}@example.com`;
const password = `Smoke-${randomUUID()}`;
const { data: created, error: cErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (cErr) throw cErr;
const uid = created.user.id;
const user = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
await user.auth.signInWithPassword({ email, password });
try {
  const { data: ex } = await user.from("exams").select("id, essay").eq("slug", "bb-2022-escriturario-agente-tecnologia").single();
  await user.rpc("create_user_exam_from_catalog", { p_exam_id: ex!.id, p_exam_date: null });
  const { data: ue } = await user.from("user_exams").select("id").eq("is_current", true).single();
  const rules = essayRules(ex!.essay as Record<string, unknown>)!;
  check("regras do BB lidas do catálogo", rules.maxScore === 100 && rules.criteria.length === 5);
  const { data: theme } = await user.from("essay_themes").select("id, title, statement").eq("exam_id", ex!.id).order("sort").limit(1).single();
  check("aluno lê os temas do catálogo", !!theme);
  const lines = estimateLines(TEXTO);
  const r = await runTask({
    task: "corrigir_redacao",
    promptVersion: corr.VERSION,
    system: corr.system,
    input: corr.buildInput({
      tipo: rules.label,
      enunciado: theme!.statement,
      criterios: rules.criteria,
      linhas: rules.lines,
      linhasEstimadas: lines,
      minimo: rules.minNote,
      notaZero: rules.zeroRules,
      texto: TEXTO,
    }),
    schema: corr.schema,
  });
  const { score, parts } = finalScore(
    rules,
    r.data.criterios.map((c) => ({ name: c.nome, score: c.nota })),
    r.data.zerada,
  );
  check(
    "correção com 5 critérios e nota entre 0 e 100",
    r.data.criterios.length === 5 && score >= 0 && score <= 100,
    `nota ${score} · US$ ${r.usage.costUsd.toFixed(4)}`,
  );
  check("achou os erros plantados (diminue, inclue)", (JSON.stringify(r.data.erros_norma).match(/diminu|inclu/gi)?.length ?? 0) >= 2);
  check("não zerou um texto no tema", !r.data.zerada);
  console.log("   critérios:", parts.map((p) => `${p.name.slice(0, 25)} ${p.score}/${p.max}`).join(" | "));
  console.log("   melhorar:", r.data.melhorar.slice(0, 2).join(" / ").slice(0, 300));
  const ins = await user
    .from("essays")
    .insert({
      user_exam_id: ue!.id,
      theme_id: theme!.id,
      theme_title: theme!.title,
      body: TEXTO,
      minutes: 40,
      score,
      max_score: 100,
      feedback: { ...r.data, parts, lines, words: wordCount(TEXTO) },
    })
    .select("id")
    .single();
  check("redação gravada pelo aluno (RLS)", !ins.error, ins.error?.message);
  const anon = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const leak = await anon
    .from("essays")
    .select("id")
    .eq("id", ins.data?.id ?? "");
  check("ninguém mais lê a redação", (leak.data ?? []).length === 0);
} finally {
  await admin.auth.admin.deleteUser(uid);
  console.log(failures ? `\n${failures} falha(s).` : "\nTudo certo (aluno de teste apagado).");
  process.exit(failures ? 1 : 0);
}
