/**
 * Log estruturado (uma linha JSON por evento) — a Vercel captura e permite filtrar por campo.
 * LGPD: NUNCA registre conteúdo do aluno (caderno, respostas, PDFs) nem e-mail. Só metadados.
 *
 *   log.info("ai.call", { task, model, ms, inputTokens })
 *   log.error("ai.call_failed", { task, status }, err)
 */
type Level = "debug" | "info" | "warn" | "error";
type Fields = Record<string, string | number | boolean | null | undefined>;

const LEVELS: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel = LEVELS[(process.env.LOG_LEVEL as Level) ?? "info"] ?? LEVELS.info;

function emit(level: Level, event: string, fields: Fields = {}, err?: unknown) {
  if (LEVELS[level] < minLevel) return;
  const line: Record<string, unknown> = { t: new Date().toISOString(), level, event, ...fields };
  if (err) {
    const e = err as { name?: string; message?: string; status?: number; stack?: string };
    line.err = { name: e.name, message: e.message?.slice(0, 500), status: e.status };
    if (process.env.NODE_ENV !== "production") line.stack = e.stack?.split("\n").slice(0, 5).join(" | ");
  }
  const out = JSON.stringify(line);
  if (level === "error") console.error(out);
  else if (level === "warn") console.warn(out);
  else console.log(out);
}

export const log = {
  debug: (event: string, f?: Fields) => emit("debug", event, f),
  info: (event: string, f?: Fields) => emit("info", event, f),
  warn: (event: string, f?: Fields, err?: unknown) => emit("warn", event, f, err),
  error: (event: string, f?: Fields, err?: unknown) => emit("error", event, f, err),
};
