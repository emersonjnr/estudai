import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "@/lib/log";

/**
 * Cards automáticos: copia para o baralho do aluno os cards do catálogo (topic_cards, feitos da aula guiada) dos assuntos
 * que ele já estudou ou que chegaram no plano do dia. Uma vez por assunto (user_topics.auto_cards_done): se o aluno apagar
 * algum, não volta. Assunto sem cards no catálogo ainda fica para a próxima vez.
 *
 * `supabase` é o cliente do aluno (RLS: só grava nos assuntos dele); `admin` (chave secreta) só lê o catálogo.
 * Devolve quantos cards entraram.
 */
export async function syncAutoCards(supabase: SupabaseClient, admin: SupabaseClient, userId: string, userTopicIds: string[]): Promise<number> {
  const ids = [...new Set(userTopicIds)].slice(0, 200);
  if (!ids.length) return 0;
  const { data: open, error } = await supabase
    .from("user_topics")
    .select("id, topic_id")
    .in("id", ids)
    .eq("auto_cards_done", false)
    .not("topic_id", "is", null);
  if (error) {
    log.error("cards.auto_topics", { user: userId, code: error.code });
    return 0;
  }
  if (!open?.length) return 0;
  const { data: cat } = await admin
    .from("topic_cards")
    .select("topic_id, sort, question, answer")
    .in(
      "topic_id",
      open.map((t) => t.topic_id as string),
    )
    .order("sort");
  if (!cat?.length) return 0;
  const byTopic = new Map<string, { question: string; answer: string }[]>();
  for (const c of cat) byTopic.set(c.topic_id as string, [...(byTopic.get(c.topic_id as string) ?? []), c as { question: string; answer: string }]);
  const ready = open.filter((t) => byTopic.has(t.topic_id as string));
  if (!ready.length) return 0;
  // Reserva os assuntos antes de copiar (duas abas abertas ao mesmo tempo não duplicam os cards).
  const { data: claimed, error: cErr } = await supabase
    .from("user_topics")
    .update({ auto_cards_done: true })
    .in(
      "id",
      ready.map((t) => t.id),
    )
    .eq("auto_cards_done", false)
    .select("id, topic_id");
  if (cErr) {
    log.error("cards.auto_claim", { user: userId, code: cErr.code });
    return 0;
  }
  const rows = (claimed ?? []).flatMap((t) =>
    (byTopic.get(t.topic_id as string) ?? []).map((c) => ({
      user_topic_id: t.id,
      type: "flash",
      question: c.question,
      answer: c.answer,
      auto: true,
    })),
  );
  if (!rows.length) return 0;
  const ins = await supabase.from("cards").insert(rows);
  if (ins.error) {
    log.error("cards.auto_insert", { user: userId, code: ins.error.code });
    // Devolve a reserva para tentar de novo depois.
    await supabase
      .from("user_topics")
      .update({ auto_cards_done: false })
      .in(
        "id",
        (claimed ?? []).map((t) => t.id),
      );
    return 0;
  }
  log.info("cards.auto", { user: userId, topics: claimed?.length ?? 0, cards: rows.length });
  return rows.length;
}
