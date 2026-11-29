/**
 * Avisos do Asaas (cobrança paga, vencida, estornada; assinatura removida).
 * Painel do Asaas → Integrações → Webhooks → URL https://SEU-SITE/api/webhooks/asaas,
 * Token de autenticação = ASAAS_WEBHOOK_TOKEN, envio sequencial, eventos de Cobranças e de Assinaturas.
 */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { handleWebhook } from "@/lib/billing/billing";
import { log } from "@/lib/log";

function safeEqual(a: string | null | undefined, b: string | null | undefined) {
  if (!a || !b) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const token = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!token || !safeEqual(req.headers.get("asaas-access-token"), token)) {
    log.warn("billing.webhook_unauthorized", { reason: !token ? "token_nao_configurado" : "token_diferente" });
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "corpo inválido" }, { status: 400 });
  try {
    const result = await handleWebhook(body);
    log.info("billing.webhook", { event: body.event ?? null, result });
    // Evento desconhecido também é 200: o Asaas pausa a fila depois de falhas seguidas.
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    log.error("billing.webhook_failed", { event: body.event ?? null }, e);
    return NextResponse.json({ ok: false }, { status: 500 }); // Asaas reenvia
  }
}

/** Abrir no navegador só confirma que o endereço existe (o Asaas usa POST). */
export async function GET() {
  return NextResponse.json({ ok: true, tokenConfigurado: Boolean(process.env.ASAAS_WEBHOOK_TOKEN) });
}
