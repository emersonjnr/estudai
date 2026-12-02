/**
 * Importa os textos de referencias/ (usados pelo mutirão) para a tabela de Materiais (Admin → Materiais).
 * Idempotente: usa o caminho do arquivo (source_file) como chave; rodar de novo atualiza o texto.
 *   npx tsx scripts/materiais/importar-referencias.mts
 * Leis (texto oficial da Câmara) entram validadas; resumos de autores e conteúdos entram como rascunho.
 */
import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { detectTitle } from "../../src/corpus/material";

config({ path: ".env.local", quiet: true });
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const planos = ["referencias/mutirao.json", "referencias/mutirao-bb.json", "referencias/mutirao-bb-basicos.json", "referencias/mutirao-santos.json"];
const vistos = new Map<string, { topico: string; banca: string }>();
for (const p of planos) {
  const plano = JSON.parse(await readFile(p, "utf8")) as { banca: string; lotes: { ref: string; topico: string }[] };
  for (const l of plano.lotes) if (!vistos.has(l.ref)) vistos.set(l.ref, { topico: l.topico, banca: plano.banca });
}

const { data: topics } = await db.from("topics").select("id, slug");
const topicId = new Map((topics ?? []).map((t) => [t.slug as string, t.id as string]));
let n = 0;
for (const [ref, { topico, banca }] of vistos) {
  const text = (await readFile(ref, "utf8")).trim();
  const kind = ref.includes("/leis/") ? "lei" : ref.includes("/autores/") ? "autor" : "conteudo";
  const lines = text.split(/\r?\n/);
  // Cabeçalho dos arquivos: 1ª linha [TIPO], 2ª o título, depois "Fonte: …".
  // Arquivos sem o cabeçalho [TIPO] têm o título já na 1ª linha.
  const line = (lines[0]?.trim().startsWith("[") ? lines[1] : lines[0])?.trim() ?? "";
  // Autores: só "Autor, “Obra”" (a 1ª linha às vezes já começa o resumo).
  const authorWork = /^(.*?["“][^"”]+["”])/.exec(line)?.[1].replace(/,\s*em\s+/, ", ");
  const title = ((kind === "autor" && authorWork) || line || detectTitle(text, ref)).slice(0, 200);
  const fonte = /^Fonte:\s*(https?:\/\/\S+)/m.exec(text)?.[1] ?? null;
  const row = {
    title,
    kind,
    topic_id: topicId.get(topico) ?? null,
    board_slug: banca,
    source_url: fonte,
    source_file: ref,
    text,
    status: kind === "lei" ? "validado" : "rascunho",
    validated_at: kind === "lei" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
  const { error } = await db.from("materials").upsert(row, { onConflict: "source_file" });
  if (error) throw new Error(`${ref}: ${error.message}`);
  n++;
  console.log(`${kind.padEnd(8)} ${row.status.padEnd(9)} ${row.topic_id ? "✓" : "✗ sem assunto"} ${title}`);
}
console.log(`\n${n} materiais importados.`);
