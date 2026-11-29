/**
 * Cliente da API v3 do Asaas (adaptado do projeto Influ, com ASSINATURAS).
 * Docs: https://docs.asaas.com — assinaturas: POST /subscriptions, GET /subscriptions/{id}/payments, DELETE /subscriptions/{id}.
 *
 *   ASAAS_API_KEY        sandbox começa com $aact_hmlg_, produção com $aact_prod_
 *   ASAAS_ENV            "sandbox" (padrão) | "production"
 *   ASAAS_WEBHOOK_TOKEN  senha que o Asaas envia no cabeçalho asaas-access-token
 *   ASAAS_BASE_URL       só em testes: aponta para o Asaas falso
 *
 * No Asaas os valores são em REAIS (decimal); no nosso banco, sempre CENTAVOS.
 */
if (typeof window !== "undefined") throw new Error("billing/asaas é só para o servidor.");

export const asaasEnabled = () => Boolean(process.env.ASAAS_API_KEY);
export const asaasSandbox = () => (process.env.ASAAS_ENV ?? "sandbox") !== "production";

function baseUrl() {
  if (process.env.ASAAS_BASE_URL) return process.env.ASAAS_BASE_URL.replace(/\/$/, "");
  return asaasSandbox() ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
}

export class AsaasError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail?: unknown,
  ) {
    super(message);
    this.name = "AsaasError";
  }
}

async function call<T>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  const key = process.env.ASAAS_API_KEY;
  if (!key) throw new AsaasError("Pagamentos não configurados (ASAAS_API_KEY).", 500);
  let res: Response;
  try {
    res = await fetch(baseUrl() + path, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      headers: { "Content-Type": "application/json", "User-Agent": "CadernoDeEstudos", access_token: key },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new AsaasError("Não conseguimos falar com o provedor de pagamentos agora. Tente de novo em instantes.", 503, String(e));
  }
  const text = await res.text();
  let data: unknown = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text.slice(0, 300) };
  }
  if (!res.ok) {
    const msg =
      (data as { errors?: { description: string }[] }).errors?.map((e) => e.description).join(" ") ||
      `Erro ${res.status} no provedor de pagamentos.`;
    throw new AsaasError(msg, res.status, data);
  }
  return data as T;
}

export type AsaasPayment = {
  id: string;
  status: string;
  value: number;
  billingType: string;
  invoiceUrl: string;
  dueDate: string;
  subscription?: string | null;
  externalReference?: string | null;
  paymentDate?: string | null;
  confirmedDate?: string | null;
};
export type AsaasSubscription = {
  id: string;
  status: "ACTIVE" | "EXPIRED" | "INACTIVE";
  value: number;
  nextDueDate: string;
  externalReference?: string | null;
  deleted?: boolean;
};

export const asaas = {
  createCustomer: (c: { name: string; cpfCnpj: string; email: string; externalReference: string }) =>
    call<{ id: string }>("POST", "/customers", { ...c, notificationDisabled: false }),
  /** billingType UNDEFINED: a pessoa escolhe Pix, boleto ou cartão na página do Asaas. */
  createSubscription: (s: { customer: string; value: number; nextDueDate: string; description: string; externalReference: string }) =>
    call<AsaasSubscription>("POST", "/subscriptions", { billingType: "UNDEFINED", cycle: "MONTHLY", ...s }),
  subscriptionPayments: (id: string) => call<{ data: AsaasPayment[] }>("GET", `/subscriptions/${id}/payments`),
  /** Remove a assinatura: para de gerar cobranças e apaga as pendentes/vencidas. As pagas ficam. */
  deleteSubscription: (id: string) => call<{ deleted: boolean; id: string }>("DELETE", `/subscriptions/${id}`),
  getPayment: (id: string) => call<AsaasPayment>("GET", `/payments/${id}`),
  pixQrCode: (id: string) => call<{ encodedImage: string; payload: string; expirationDate: string }>("GET", `/payments/${id}/pixQrCode`),
  /** Diagnóstico: testa se a chave funciona. */
  balance: () => call<{ balance: number }>("GET", "/finance/balance"),
};

/** Status que significam dinheiro garantido (cartão CONFIRMED já conta). */
export const PAID_STATUSES = new Set(["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"]);
export const DEAD_STATUSES: Record<string, "VENCIDO" | "ESTORNADO" | "CANCELADO"> = {
  OVERDUE: "VENCIDO",
  REFUNDED: "ESTORNADO",
  REFUND_REQUESTED: "ESTORNADO",
  CHARGEBACK_REQUESTED: "ESTORNADO",
  DELETED: "CANCELADO",
};
