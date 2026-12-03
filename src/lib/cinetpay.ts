const API_BASE = "https://api-checkout.cinetpay.com/v2";

export type CinetPayCurrency = "USD" | "CDF";

export interface InitiatePaymentInput {
  transactionId: string;
  amount: number;
  currency: CinetPayCurrency;
  description: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notifyUrl: string;
  returnUrl: string;
  channels?: string;
}

export interface InitiatePaymentResult {
  paymentUrl: string;
  token: string;
}

export interface PaymentStatusResult {
  success: boolean;
  status: string | null;
  paymentMethod: string | null;
  raw: unknown;
}

function credentials() {
  const siteId = process.env.CINETPAY_SITE_ID;
  const apiKey = process.env.CINETPAY_API_KEY;
  if (!siteId || !apiKey) return null;
  return { siteId, apiKey };
}

export function isCinetPayConfigured(): boolean {
  return credentials() !== null;
}

async function post(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  return { ok: res.ok, status: res.status, json };
}

/** Crée une transaction CinetPay et retourne l'URL de paiement hébergée. */
export async function initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
  const creds = credentials();
  if (!creds) throw new Error("CinetPay non configuré");

  const { ok, json } = await post("/payment", {
    apikey: creds.apiKey,
    site_id: creds.siteId,
    transaction_id: input.transactionId,
    amount: Math.round(input.amount),
    currency: input.currency,
    description: input.description.replace(/[#/$_&]/g, " ").slice(0, 150),
    notify_url: input.notifyUrl,
    return_url: input.returnUrl,
    channels: input.channels ?? "ALL",
    customer_name: input.customerName,
    customer_email: input.customerEmail,
    customer_phone_number: input.customerPhone,
    lang: "fr",
    metadata: input.transactionId,
  });

  const data = json?.data as Record<string, unknown> | undefined;
  const paymentUrl = (data?.payment_url ?? json?.payment_url) as string | undefined;
  const token = (data?.token ?? json?.token) as string | undefined;

  if (!ok || !paymentUrl || !token) {
    console.error("[cinetpay initiate]", json);
    throw new Error("CinetPay a refusé la transaction");
  }
  return { paymentUrl, token };
}

/** Vérification serveur-à-serveur du statut réel d'une transaction. */
export async function checkPaymentStatus(transactionId: string): Promise<PaymentStatusResult> {
  const creds = credentials();
  if (!creds) return { success: false, status: null, paymentMethod: null, raw: null };

  const { json } = await post("/payment/check", {
    apikey: creds.apiKey,
    site_id: creds.siteId,
    transaction_id: transactionId,
  });

  const data = json?.data as Record<string, unknown> | undefined;
  const status = (data?.status as string | undefined) ?? null;
  const code = json?.code as string | undefined;
  const accepted = code === "00" || status === "ACCEPTED" || status === "SUCCESS";

  return {
    success: accepted,
    status,
    paymentMethod: (data?.payment_method as string | undefined) ?? null,
    raw: json,
  };
}
