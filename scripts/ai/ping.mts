import { config } from "dotenv";
import { AnthropicFoundry } from "@anthropic-ai/foundry-sdk";
import OpenAI from "openai";
config({ path: ".env.local" });
const resource = process.env.AZURE_FOUNDRY_RESOURCE!;
const apiKey = process.env.AZURE_FOUNDRY_API_KEY!;

async function claude() {
  const c = new AnthropicFoundry({ apiKey, resource });
  const t = Date.now();
  const r = await c.messages.create({ model: "claude-sonnet-5-5", max_tokens: 50, messages: [{ role: "user", content: "Responda só: ok" }] });
  console.log("claude:", r.stop_reason, JSON.stringify(r.content.filter(b => b.type === "text").map(b => b.text)), r.usage.input_tokens, r.usage.output_tokens, `${Date.now() - t}ms`);
}
async function gpt(baseURL: string) {
  const c = new OpenAI({ apiKey, baseURL });
  const t = Date.now();
  const r = await c.responses.create({ model: "gpt-6-luna", input: "Responda só: ok", max_output_tokens: 50 });
  console.log("gpt:", baseURL, JSON.stringify(r.output_text), r.usage?.input_tokens, r.usage?.output_tokens, `${Date.now() - t}ms`);
}
await claude().catch(e => console.log("claude ERRO:", e.status, e.message?.slice(0, 300)));
for (const b of [`https://${resource}.openai.azure.com/openai/v1/`, `https://${resource}.services.ai.azure.com/openai/v1/`]) {
  try { await gpt(b); break; } catch (e) { const x = e as { status?: number; message?: string }; console.log("gpt ERRO:", b, x.status, x.message?.slice(0, 200)); }
}
