/**
 * Limpa o texto das inéditas já geradas (em revisão ou aprovadas), com as mesmas regras que o gerador aplica antes de gravar
 * (src/domain/question-text.ts): tira "de acordo com a referência" do enunciado, tira da explicação as frases que citam a
 * ordem das alternativas (que são embaralhadas) e reprova as que citam "Texto 1/2" da referência sem trazer o trecho.
 *
 *   npm run questions:limpar               # mostra o que mudaria
 *   npm run questions:limpar -- --aplicar
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { citaTextoAusente, consertarPerguntaCortada, limparEnunciado, limparExplicacao } from "../../src/domain/question-text";

config({ path: ".env.local", quiet: true });
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const aplicar = process.argv.includes("--aplicar");

const rows: { id: string; stem: string; explanation: string | null }[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db
    .from("questions")
    .select("id, stem, explanation")
    .is("owner_id", null)
    .in("status", ["em_revisao", "aprovada"])
    .order("id")
    .range(f, f + 999);
  if (error) throw error;
  rows.push(...((data ?? []) as typeof rows));
  if (!data || data.length < 1000) break;
}

const tot = { reprovadas: 0, enunciados: 0, explicacoes: 0 };
for (const q of rows) {
  if (citaTextoAusente(q.stem)) {
    tot.reprovadas++;
    if (aplicar) await db.from("questions").update({ status: "rejeitada" }).eq("id", q.id);
    continue;
  }
  const stem = consertarPerguntaCortada(limparEnunciado(q.stem));
  const explanation = q.explanation ? limparExplicacao(q.explanation) : q.explanation;
  if (stem !== q.stem) tot.enunciados++;
  if (explanation !== q.explanation) tot.explicacoes++;
  if (aplicar && (stem !== q.stem || explanation !== q.explanation)) await db.from("questions").update({ stem, explanation }).eq("id", q.id);
}
console.log(
  `${rows.length} questões · ${tot.reprovadas} reprovadas (Texto 1/2 ausente) · ${tot.enunciados} enunciados e ${tot.explicacoes} explicações limpos${aplicar ? "" : " (simulação: use --aplicar)"}.`,
);
