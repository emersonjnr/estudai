/**
 * Ponto único de chamada de IA. Toda chamada:
 *   1. escolhe modelo pela tarefa (models.ts);
 *   2. pede saída ESTRUTURADA e valida com zod;
 *   3. registra log (sem conteúdo do aluno) e consumo em ai_usage (tokens, custo, latência, erro).
 *
 * Só servidor/scripts: usa segredos. Não importe em Client Components.
 */
import { AnthropicFoundry } from "@anthropic-ai/foundry-sdk";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import OpenAI from "openai";
import { zodResponseFormat, zodTextFormat } from "openai/helpers/zod";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { log } from "@/lib/log";
import { aiMode, estimateCostUsd, PaidModelBlockedError, resolveModel, type AiTask } from "./models";

if (typeof window !== "undefined") throw new Error("src/ai/client.ts é só para o servidor.");

export interface PdfInput {
  /** PDF em base64, sem quebras de linha. */
  base64: string;
}

export interface RunTaskOptions<S extends z.ZodType> {
  task: AiTask;
  /** Versão do prompt (ex.: "conferir_resposta@1") — vai para o log e para ai_usage. */
  promptVersion: string;
  system: string;
  /** Texto do usuário já montado pelo prompt (material do aluno delimitado como DADO). */
  input: string;
  schema: S;
  pdf?: PdfInput;
  /** Para cota e auditoria. Omitir em jobs internos. */
  userId?: string | null;
}

export interface TaskResult<T> {
  data: T;
  usage: { inputTokens: number; outputTokens: number; cacheReadTokens: number; costUsd: number; ms: number };
  model: string;
}

export class AiTaskError extends Error {
  constructor(
    message: string,
    readonly code: "refusal" | "truncated" | "invalid_output" | "provider_error" | "config" | "paid_blocked",
    readonly status?: number,
  ) {
    super(message);
    this.name = "AiTaskError";
  }
}

function env() {
  const resource = process.env.AZURE_FOUNDRY_RESOURCE;
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY;
  if (!resource || !apiKey) throw new AiTaskError("Defina AZURE_FOUNDRY_RESOURCE e AZURE_FOUNDRY_API_KEY.", "config");
  return { resource, apiKey };
}

let anthropicClient: AnthropicFoundry | null = null;
let openaiClient: OpenAI | null = null;
let groqClient: OpenAI | null = null;
let cerebrasClient: OpenAI | null = null;

function groq() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new AiTaskError("Defina GROQ_API_KEY (modo dev) ou use AI_MODE=prod.", "config");
  groqClient ??= new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1", maxRetries: 2, timeout: 2 * 60_000 });
  return groqClient;
}

/** Cerebras (grátis): API compatível com OpenAI. Só o conferente reserva usa. */
function cerebras() {
  const apiKey = process.env.CEREBRAS_API_KEY;
  if (!apiKey) throw new AiTaskError("Defina CEREBRAS_API_KEY no .env.local para usar o conferente reserva.", "config");
  cerebrasClient ??= new OpenAI({ apiKey, baseURL: "https://api.cerebras.ai/v1", maxRetries: 2, timeout: 2 * 60_000 });
  return cerebrasClient;
}

function anthropic() {
  const { resource, apiKey } = env();
  anthropicClient ??= new AnthropicFoundry({ apiKey, resource, maxRetries: 2, timeout: 5 * 60_000 });
  return anthropicClient;
}
function openai() {
  const { resource, apiKey } = env();
  openaiClient ??= new OpenAI({
    apiKey,
    baseURL: `https://${resource}.openai.azure.com/openai/v1/`,
    maxRetries: 2,
    timeout: 2 * 60_000,
  });
  return openaiClient;
}

export async function runTask<S extends z.ZodType>(opts: RunTaskOptions<S>): Promise<TaskResult<z.infer<S>>> {
  let choice;
  try {
    choice = resolveModel(opts.task);
  } catch (e) {
    if (e instanceof PaidModelBlockedError) {
      log.warn("ai.paid_blocked", { task: opts.task, mode: aiMode() });
      throw new AiTaskError(e.message, "paid_blocked");
    }
    throw e;
  }
  const started = Date.now();
  const base = { task: opts.task, model: choice.deployment, mode: aiMode(), prompt: opts.promptVersion, user: opts.userId ?? null };

  try {
    const r =
      choice.provider === "foundry-anthropic"
        ? await callClaude(opts, choice.deployment, choice.maxOutputTokens, choice.effort)
        : choice.provider === "groq"
          ? await callGroq(opts, choice.deployment, choice.maxOutputTokens)
          : choice.provider === "cerebras"
            ? await callGroq(opts, choice.deployment, choice.maxOutputTokens, cerebras())
            : await callOpenAI(opts, choice.deployment, choice.maxOutputTokens);

    const ms = Date.now() - started;
    const costUsd = estimateCostUsd(choice.deployment, r.inputTokens, r.outputTokens);
    const usage = { inputTokens: r.inputTokens, outputTokens: r.outputTokens, cacheReadTokens: r.cacheReadTokens, costUsd, ms };
    log.info("ai.call", { ...base, ok: true, ms, in: r.inputTokens, out: r.outputTokens, cache: r.cacheReadTokens, usd: round6(costUsd) });
    await recordUsage({ ...base, ok: true, ...usage, error: null });
    return { data: r.data, usage, model: choice.deployment };
  } catch (err) {
    const ms = Date.now() - started;
    const e = toTaskError(err);
    log.error("ai.call_failed", { ...base, ok: false, ms, code: e.code, status: e.status }, err);
    await recordUsage({ ...base, ok: false, ms, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, costUsd: 0, error: e.code });
    throw e;
  }
}

interface RawResult<T> {
  data: T;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
}

async function callClaude<S extends z.ZodType>(
  opts: RunTaskOptions<S>,
  model: string,
  maxTokens: number,
  effort?: "low" | "medium" | "high",
): Promise<RawResult<z.infer<S>>> {
  const content: Anthropic.ContentBlockParam[] = [];
  if (opts.pdf) {
    content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: opts.pdf.base64 } });
  }
  content.push({ type: "text", text: opts.input });

  // Streaming evita timeout HTTP em saídas longas (extração de prova).
  const stream = anthropic().messages.stream({
    model,
    max_tokens: maxTokens,
    // Instruções fixas primeiro e em cache: o prefixo se repete entre chamadas da mesma tarefa.
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content }],
    output_config: { format: zodOutputFormat(opts.schema), ...(effort ? { effort } : {}) },
  });
  const msg = await stream.finalMessage();

  if (msg.stop_reason === "refusal") throw new AiTaskError("O modelo recusou a tarefa.", "refusal");
  if (msg.stop_reason === "max_tokens") throw new AiTaskError("Resposta cortada no limite de tokens.", "truncated");

  const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return {
    data: parseJson(opts.schema, text),
    inputTokens: msg.usage.input_tokens + (msg.usage.cache_creation_input_tokens ?? 0) + (msg.usage.cache_read_input_tokens ?? 0),
    outputTokens: msg.usage.output_tokens,
    cacheReadTokens: msg.usage.cache_read_input_tokens ?? 0,
  };
}

async function callOpenAI<S extends z.ZodType>(opts: RunTaskOptions<S>, model: string, maxTokens: number): Promise<RawResult<z.infer<S>>> {
  if (opts.pdf) throw new AiTaskError(`A tarefa ${opts.task} com PDF precisa de um modelo Claude.`, "config");
  const r = await openai().responses.parse({
    model,
    instructions: opts.system,
    input: opts.input,
    max_output_tokens: maxTokens,
    text: { format: zodTextFormat(opts.schema, opts.task) },
  });
  if (r.status === "incomplete") throw new AiTaskError(`Resposta incompleta: ${r.incomplete_details?.reason}`, "truncated");
  if (r.output_parsed == null) throw new AiTaskError("Saída vazia ou fora do formato.", "invalid_output");
  return {
    data: parseJson(opts.schema, JSON.stringify(r.output_parsed)),
    inputTokens: r.usage?.input_tokens ?? 0,
    outputTokens: r.usage?.output_tokens ?? 0,
    cacheReadTokens: r.usage?.input_tokens_details?.cached_tokens ?? 0,
  };
}

/** Groq (modo dev) e Cerebras: APIs compatíveis com OpenAI, chat completions + JSON schema. */
async function callGroq<S extends z.ZodType>(
  opts: RunTaskOptions<S>,
  model: string,
  maxTokens: number,
  client: OpenAI = groq(),
): Promise<RawResult<z.infer<S>>> {
  if (opts.pdf) throw new AiTaskError(`A tarefa ${opts.task} com PDF não roda no Groq/Cerebras.`, "config");
  const r = await client.chat.completions.create({
    model,
    max_completion_tokens: maxTokens,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.input },
    ],
    response_format: zodResponseFormat(opts.schema, opts.task),
  });
  const choice = r.choices[0];
  if (choice?.finish_reason === "length") throw new AiTaskError("Resposta cortada no limite de tokens.", "truncated");
  const text = choice?.message?.content ?? "";
  return {
    data: parseJson(opts.schema, text),
    inputTokens: r.usage?.prompt_tokens ?? 0,
    outputTokens: r.usage?.completion_tokens ?? 0,
    cacheReadTokens: r.usage?.prompt_tokens_details?.cached_tokens ?? 0,
  };
}

function parseJson<S extends z.ZodType>(schema: S, text: string): z.infer<S> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new AiTaskError("A IA não devolveu JSON válido.", "invalid_output");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new AiTaskError(
      `Saída fora do esquema: ${parsed.error.issues
        .slice(0, 3)
        .map((i) => i.path.join(".") + " " + i.message)
        .join("; ")}`,
      "invalid_output",
    );
  }
  return parsed.data;
}

function toTaskError(err: unknown): AiTaskError {
  if (err instanceof AiTaskError) return err;
  if (err instanceof Anthropic.APIError) return new AiTaskError(err.message, "provider_error", err.status);
  if (err instanceof OpenAI.APIError) return new AiTaskError(err.message, "provider_error", err.status);
  return new AiTaskError((err as Error)?.message ?? String(err), "provider_error");
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

/** Grava em ai_usage com a chave secreta. Falha aqui NUNCA derruba a chamada de IA. */
async function recordUsage(r: {
  task: string;
  model: string;
  prompt: string;
  user: string | null;
  ok: boolean;
  ms: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  costUsd: number;
  error: string | null;
}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key || process.env.AI_USAGE_DISABLED === "1") return;
  try {
    const db = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await db.from("ai_usage").insert({
      user_id: r.user,
      task: r.task,
      model: r.model,
      prompt_version: r.prompt,
      input_tokens: r.inputTokens,
      output_tokens: r.outputTokens,
      cache_read_tokens: r.cacheReadTokens,
      cost_usd: round6(r.costUsd),
      latency_ms: r.ms,
      ok: r.ok,
      error_code: r.error,
    });
    if (error) log.warn("ai.usage_not_recorded", { task: r.task, reason: error.message.slice(0, 200) });
  } catch (e) {
    log.warn("ai.usage_not_recorded", { task: r.task }, e);
  }
}
