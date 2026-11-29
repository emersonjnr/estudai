import { config } from "dotenv";
config({ path: ".env.local" });
process.env.AI_USAGE_DISABLED = "1";
const { runTask } = await import("../../src/ai/client");
const p = await import("../../src/ai/prompts/caderno-para-cards");
const caderno = `BNCC Educação Infantil: são 6 direitos de aprendizagem: conviver, brincar, participar, explorar, expressar e conhecer-se.
Os campos de experiência são 5: O eu, o outro e o nós; Corpo, gestos e movimentos; Traços, sons, cores e formas; Escuta, fala, pensamento e imaginação; Espaços, tempos, quantidades, relações e transformações.
Minha pegadinha: confundi direitos com campos. Macete: direitos são VERBOS.
A BNCC da EI foi homologada em 1996.`;
const r = await runTask({ task: "caderno_para_cards", promptVersion: p.VERSION, system: p.system, input: p.buildInput({ assunto: "BNCC – Educação Infantil", caderno }), schema: p.schema });
console.log(`${r.data.cards.length} cards · ${r.model} · ${r.usage.ms} ms`);
r.data.cards.forEach((c) => console.log(` [${c.tipo}] ${c.pergunta}`));
console.log("possíveis erros:", r.data.possiveis_erros.join(" | ") || "(nenhum)");
