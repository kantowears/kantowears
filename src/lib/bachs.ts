import crypto from "crypto";

export interface BachsCheckoutInput {
  orderReference: string;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  successUrl: string;
  cancelUrl: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    size: string;
  }>;
}

export interface BachsCheckoutResult {
  mode: "live" | "sandbox_simulator";
  reference: string;
  checkoutUrl: string;
  raw?: unknown;
}

function getBachsBaseUrl(): string {
  const key = process.env.BACHS_API_KEY || "";
  if (process.env.BACHS_BASE_URL) return process.env.BACHS_BASE_URL;
  return key.startsWith("sk_live_")
    ? "https://api.bachs.io"
    : "https://sandbox-api.bachs.io";
}

export async function createBachsCheckoutSession(
  input: BachsCheckoutInput
): Promise<BachsCheckoutResult> {
  const apiKey = process.env.BACHS_API_KEY?.trim();

  if (!apiKey) {
    // Local sandbox simulator fallback when BACHS_API_KEY is not configured
    const reference = `bachs_sim_${crypto.randomBytes(8).toString("hex")}`;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const checkoutUrl = `${baseUrl}/checkout/sandbox-pay?ref=${encodeURIComponent(
      reference
    )}&order=${encodeURIComponent(input.orderReference)}`;
    return {
      mode: "sandbox_simulator",
      reference,
      checkoutUrl,
    };
  }

  const response = await fetch(`${getBachsBaseUrl()}/v1/checkout-sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customer: {
        email: input.customerEmail,
        name: input.customerName,
      },
      pricing: {
        amount: Math.round(input.amount * 100),
        currency: input.currency,
      },
      metadata: {
        order_reference: input.orderReference,
      },
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Bachs.io checkout error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    id?: string;
    session_id?: string;
    checkout_url?: string;
    url?: string;
  };

  const reference = data.id || data.session_id;
  const checkoutUrl = data.checkout_url || data.url;
  if (!reference || !checkoutUrl) {
    throw new Error("Bachs.io returned an invalid checkout session payload.");
  }

  return {
    mode: "live",
    reference,
    checkoutUrl,
    raw: data,
  };
}

export async function verifyBachsPaymentWithApi(reference: string): Promise<{
  verified: boolean;
  status: string;
  amount?: number;
  currency?: string;
  raw?: unknown;
}> {
  const apiKey = process.env.BACHS_API_KEY?.trim();
  if (!apiKey) {
    return { verified: false, status: "SIMULATOR_ONLY" };
  }

  const response = await fetch(
    `${getBachsBaseUrl()}/v1/checkout-sessions/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return { verified: false, status: `HTTP_${response.status}` };
  }

  const data = (await response.json()) as {
    status?: string;
    payment_status?: string;
    amount?: number;
    currency?: string;
  };

  const status = (data.payment_status || data.status || "").toUpperCase();
  const verified = status === "PAID" || status === "SUCCEEDED" || status === "COMPLETED";

  return {
    verified,
    status,
    amount: typeof data.amount === "number" ? data.amount / 100 : undefined,
    currency: data.currency,
    raw: data,
  };
}

export function verifyBachsWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = process.env.BACHS_WEBHOOK_SECRET?.trim();
  if (!secret) {
    // Allow local simulator webhooks only when no secret is configured in dev
    return process.env.NODE_ENV !== "production";
  }
  if (!signatureHeader) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const provided = signatureHeader.replace(/^sha256=/i, "").trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
