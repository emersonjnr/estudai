"use server";

import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { runUserTask, type UserTaskResult } from "@/ai/user-task";
import * as conferir from "@/ai/prompts/conferir-resposta";
import * as explica from "@/ai/prompts/me-explica";
import * as cadernoCards from "@/ai/prompts/caderno-para-cards";
import { notesToText } from "@/lib/sanitize";
import { placeCorrect } from "@/domain/answer-position";

const uuid = z.uuid();

async function loadCard(cardId: string) {
  const { supabase, userId } = await requireUser();
  const { data: card } = await supabase
    .from("cards")
    .select("id, question, answer, options, correct_index, user_topic_id")
    .eq("id", cardId)
    .maybeSingle();
  return { supabase, userId, card };
}

const referenceOf = (c: { answer: string | null; options: string[] | null; correct_index: number | null }) =>
  c.answer ?? (c.options && c.correct_index != null ? c.options[c.correct_index] : "");

/** "🤖 Conferir minha resposta" (card de escrever). */
export async function conferirResposta(cardId: string, typed: string): Promise<UserTaskResult<conferir.Output>> {
  if (!uuid.safeParse(cardId).success) return { ok: false, message: "Card não encontrado." };
  if (!typed.trim()) return { ok: false, message: "Escreva o que você lembra antes de conferir." };
  const { supabase, userId, card } = await loadCard(cardId);
  if (!card) return { ok: false, message: "Card não encontrado." };
  return runUserTask(supabase, userId, {
    task: "conferir_resposta",
    promptVersion: conferir.VERSION,
    system: conferir.system,
    input: conferir.buildInput({ pergunta: card.question, referencia: referenceOf(card), respostaAluno: typed.slice(0, 3000) }),
    schema: conferir.schema,
  });
}

/** "🤖 Me explica melhor". */
export async function meExplica(cardId: string): Promise<UserTaskResult<explica.Output>> {
  if (!uuid.safeParse(cardId).success) return { ok: false, message: "Card não encontrado." };
  const { supabase, userId, card } = await loadCard(cardId);
  if (!card) return { ok: false, message: "Card não encontrado." };
  const { data: notes } = await supabase.from("notes").select("html").eq("user_topic_id", card.user_topic_id).maybeSingle();
  return runUserTask(supabase, userId, {
    task: "me_explica",
    promptVersion: explica.VERSION,
    system: explica.system,
    input: explica.buildInput({
      pergunta: card.question,
      referencia: referenceOf(card),
      notasAluno: notes?.html ? notesToText(notes.html).slice(0, 4000) : undefined,
    }),
    schema: explica.schema,
  });
}

export interface SuggestedCard {
  type: "flash" | "mc";
  question: string;
  answer?: string;
  options?: string[];
  correctIndex?: number;
  explanation: string;
}

/** "✨ Transformar meu caderno em cards" (IA+): só SUGERE; o aluno escolhe o que guardar. */
export async function sugerirCardsDoCaderno(
  topicId: string,
): Promise<{ ok: true; cards: SuggestedCard[]; warnings: string[] } | { ok: false; message: string; upgrade?: boolean }> {
  if (!uuid.safeParse(topicId).success) return { ok: false, message: "Assunto não encontrado." };
  const { supabase, userId } = await requireUser();
  const [{ data: topic }, { data: notes }] = await Promise.all([
    supabase.from("user_topics").select("title").eq("id", topicId).maybeSingle(),
    supabase.from("notes").select("html").eq("user_topic_id", topicId).maybeSingle(),
  ]);
  const text = notes?.html ? notesToText(notes.html) : "";
  if (!topic) return { ok: false, message: "Assunto não encontrado." };
  if (text.length < 80) return { ok: false, message: "Escreva um pouco mais no caderno antes (pelo menos algumas linhas)." };

  const r = await runUserTask(supabase, userId, {
    task: "caderno_para_cards",
    promptVersion: cadernoCards.VERSION,
    system: cadernoCards.system,
    input: cadernoCards.buildInput({ assunto: topic.title, caderno: text.slice(0, 12000) }),
    schema: cadernoCards.schema,
  });
  if (!r.ok) return r;
  const cards: SuggestedCard[] = r.data.cards
    .filter((c) => c.pergunta.trim())
    .map((c) => {
      if (c.tipo === "mc" && c.alternativas.length >= 2) {
        const placed = placeCorrect(c.alternativas[0], c.alternativas.slice(1, 5));
        return { type: "mc", question: c.pergunta, options: placed.options, correctIndex: placed.correctIndex, explanation: c.explicacao };
      }
      return { type: "flash", question: c.pergunta, answer: c.resposta || c.explicacao, explanation: c.explicacao };
    });
  return { ok: true, cards, warnings: r.data.possiveis_erros };
}
