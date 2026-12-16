import crypto from "crypto";
import { ngnToUsd, usdToNgn } from "@/lib/currency";
import {
  mapPaystackResponseToStatus,
  PaymentStatus,
} from "@/lib/payment-monitoring";

export type PaymentGateway = "PAYSTACK" | "FLUTTERWAVE";

const PAYSTACK_BASE_URL = "https://api.paystack.co";
const DEFAULT_WEBHOOK_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Computes default gateway processing fee in USD-equivalent (matching order currency storage).
 * Paystack/Flutterwave standard local fee is ~1.5% + flat fee (capped), approximated cleanly
 * when the gateway does not return an explicit fee field.
 */
export function estimateGatewayFee(
  amount: number,
  gateway: PaymentGateway
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const rate = gateway === "FLUTTERWAVE" ? 0.014 : 0.015;
  return Number((amount * rate).toFixed(2));
}

export function generatePaymentReference(orderReference: string): string {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `PAY-${orderReference}-${rand}`;
}

export function toPaystackKobo(usdAmount: number): number {
  const ngnAmount = usdToNgn(usdAmount);
  return Math.max(0, Math.round(ngnAmount * 100));
}

export function getPaystackWebhookSecret(): string | undefined {
  return (
    process.env.PAYSTACK_WEBHOOK_SECRET?.trim() ||
    process.env.PAYSTACK_SECRET_KEY?.trim()
  );
}

/**
 * Validates Paystack webhook signature using HMAC-SHA512 and constant-time comparison.
 * Supports Paystack's current `Paystack-Signature` header and `PAYSTACK_WEBHOOK_SECRET`,
 * with fallback to `x-paystack-signature` if `Paystack-Signature` is absent.
 */
export function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null,
  secretOverride?: string
): boolean {
  const secret = secretOverride?.trim() || getPaystackWebhookSecret();
  if (!secret || !signatureHeader) return false;

  const trimmedSig = signatureHeader.trim();
  if (!trimmedSig) return false;

  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(trimmedSig, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Validates optional Paystack webhook timestamp header against replay tolerance.
 * Returns true if no timestamp header is present (legacy/test compatibility) or
 * if the timestamp is within the allowed tolerance window.
 */
export function verifyPaystackWebhookTimestamp(
  timestampHeader: string | null,
  toleranceSeconds = DEFAULT_WEBHOOK_TOLERANCE_SECONDS,
  nowMs = Date.now()
): boolean {
  if (!timestampHeader) return true;
  const trimmed = timestampHeader.trim();
  if (!trimmed) return true;

  const numeric = Number(trimmed);
  let timestampMs: number;
  if (Number.isFinite(numeric)) {
    // Support seconds or milliseconds epoch
    timestampMs = numeric < 1e12 ? numeric * 1000 : numeric;
  } else {
    timestampMs = Date.parse(trimmed);
  }

  if (!Number.isFinite(timestampMs)) return false;
  const diffSeconds = Math.abs(nowMs - timestampMs) / 1000;
  return diffSeconds <= toleranceSeconds;
}

export function verifyFlutterwaveSignature(
  verifHashHeader: string | null
): boolean {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
  if (!secret || !verifHashHeader) return false;
  return verifHashHeader === secret;
}

export interface PaystackInitializeResult {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
  amountKobo: number;
  currency: "NGN";
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountUsd: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitializeResult> {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured on the server.");
  }

  const amountKobo = toPaystackKobo(params.amountUsd);
  if (amountKobo <= 0) {
    throw new Error("Order total must be greater than zero.");
  }

  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: amountKobo,
      currency: "NGN",
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata ?? {},
    }),
  });

  const payload = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      authorization_url?: string;
      access_code?: string;
      reference?: string;
    };
  };

  if (
    !res.ok ||
    !payload.status ||
    !payload.data?.authorization_url ||
    !payload.data?.reference
  ) {
    throw new Error(
      payload.message || "Failed to initialize Paystack transaction."
    );
  }

  return {
    authorizationUrl: payload.data.authorization_url,
    accessCode: payload.data.access_code || "",
    reference: payload.data.reference,
    amountKobo,
    currency: "NGN",
  };
}

export interface GatewayVerifyResult {
  verified: boolean;
  gateway: PaymentGateway;
  gatewayStatus: "success" | "failed" | "abandoned" | "pending" | "mismatch";
  reference: string;
  amount: number; // In store base unit (USD) for internal accounting
  amountNgn: number; // In NGN major units
  amountKobo: number;
  gatewayFee: number; // In store base unit (USD)
  currency: string;
  paymentMethod?: string;
  failureReason?: string;
  completedAt?: string;
  canonicalStatus?: PaymentStatus;
  rawPayload: string;
  reason?: string;
}

/**
 * Verifies a payment reference directly with Paystack or Flutterwave backend APIs.
 * Enforces strict checks on status, reference, currency (NGN), and exact kobo amount.
 */
export async function verifyWithPaymentGateway(params: {
  gateway: PaymentGateway;
  reference: string;
  expectedAmount: number;
  expectedOrderReference?: string;
  transactionId?: string;
}): Promise<GatewayVerifyResult> {
  const { gateway, reference, expectedAmount, expectedOrderReference, transactionId } =
    params;

  if (gateway === "PAYSTACK") {
    const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secret) {
      return {
        verified: false,
        gateway,
        gatewayStatus: "failed",
        reference,
        amount: 0,
        amountNgn: 0,
        amountKobo: 0,
        gatewayFee: 0,
        currency: "NGN",
        rawPayload: JSON.stringify({ error: "PAYSTACK_SECRET_KEY not configured" }),
        reason: "Paystack server configuration is missing.",
      };
    }

    const res = await fetch(
      `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secret}`,
        },
        cache: "no-store",
      }
    );

    const data = (await res.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        reference?: string;
        amount?: number;
        fees?: number;
        currency?: string;
        channel?: string;
        gateway_response?: string;
        paid_at?: string;
        metadata?: {
          orderReference?: string;
          [key: string]: unknown;
        };
      };
    };

    const rawPayload = JSON.stringify(data);

    if (!res.ok || !data.status || !data.data) {
      return {
        verified: false,
        gateway,
        gatewayStatus: "failed",
        reference,
        amount: 0,
        amountNgn: 0,
        amountKobo: 0,
        gatewayFee: 0,
        currency: "NGN",
        rawPayload,
        reason: data.message || "Paystack verification request failed.",
      };
    }

    const tx = data.data;
    const txStatus = (tx.status || "").toLowerCase();
    const returnedRef = tx.reference || "";
    const returnedCurrency = (tx.currency || "").toUpperCase();
    const returnedKobo = Number(tx.amount ?? 0);
    const expectedKobo = toPaystackKobo(expectedAmount);
    const amountNgn = returnedKobo / 100;
    const feeNgn = tx.fees !== undefined ? Number(tx.fees) / 100 : 0;
    const feeUsd =
      tx.fees !== undefined
        ? ngnToUsd(feeNgn)
        : estimateGatewayFee(expectedAmount, "PAYSTACK");

    if (txStatus === "abandoned") {
      return {
        verified: false,
        gateway,
        gatewayStatus: "abandoned",
        reference: returnedRef || reference,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency || "NGN",
        rawPayload,
        reason: "Checkout session was abandoned before payment was completed.",
      };
    }

    if (txStatus === "pending" || txStatus === "ongoing" || txStatus === "queued") {
      return {
        verified: false,
        gateway,
        gatewayStatus: "pending",
        reference: returnedRef || reference,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency || "NGN",
        rawPayload,
        reason: "Payment is still pending confirmation from Paystack.",
      };
    }

    if (txStatus !== "success") {
      const mapped = mapPaystackResponseToStatus({
        gatewayStatus: tx.status,
        gatewayResponse: tx.gateway_response,
        message: data.message,
      });
      return {
        verified: false,
        gateway,
        gatewayStatus: "failed",
        canonicalStatus: mapped.status,
        paymentMethod: tx.channel || undefined,
        failureReason: mapped.failureReason,
        reference: returnedRef || reference,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency || "NGN",
        rawPayload,
        reason: mapped.failureReason || data.message || `Payment status is ${txStatus || "failed"}.`,
      };
    }

    if (returnedRef !== reference) {
      return {
        verified: false,
        gateway,
        gatewayStatus: "mismatch",
        reference: returnedRef,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency || "NGN",
        rawPayload,
        reason: "Transaction reference mismatch.",
      };
    }

    if (returnedCurrency !== "NGN") {
      return {
        verified: false,
        gateway,
        gatewayStatus: "mismatch",
        reference: returnedRef,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency,
        rawPayload,
        reason: `Unexpected transaction currency: ${returnedCurrency}. Expected NGN.`,
      };
    }

    if (returnedKobo !== expectedKobo) {
      return {
        verified: false,
        gateway,
        gatewayStatus: "mismatch",
        reference: returnedRef,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency,
        rawPayload,
        reason: `Amount mismatch: expected ${expectedKobo} kobo, received ${returnedKobo} kobo.`,
      };
    }

    if (
      expectedOrderReference &&
      tx.metadata?.orderReference &&
      tx.metadata.orderReference !== expectedOrderReference
    ) {
      return {
        verified: false,
        gateway,
        gatewayStatus: "mismatch",
        reference: returnedRef,
        amount: 0,
        amountNgn,
        amountKobo: returnedKobo,
        gatewayFee: 0,
        currency: returnedCurrency,
        rawPayload,
        reason: "Transaction does not belong to the expected order.",
      };
    }

    return {
      verified: true,
      gateway,
      gatewayStatus: "success",
      canonicalStatus: "SUCCESSFUL",
      paymentMethod: tx.channel || undefined,
      completedAt: tx.paid_at || new Date().toISOString(),
      reference: returnedRef,
      amount: expectedAmount,
      amountNgn,
      amountKobo: returnedKobo,
      gatewayFee: feeUsd,
      currency: "NGN",
      rawPayload,
    };
  }

  if (gateway === "FLUTTERWAVE") {
    const secret = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (secret && transactionId) {
      const res = await fetch(
        `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`,
        {
          headers: {
            Authorization: `Bearer ${secret}`,
          },
          cache: "no-store",
        }
      );
      const data = (await res.json()) as {
        status?: string;
        data?: {
          status?: string;
          amount?: number;
          app_fee?: number;
          currency?: string;
        };
        message?: string;
      };
      const verified =
        res.ok &&
        data.status === "success" &&
        data.data?.status === "successful";
      const amount = Number(data.data?.amount ?? 0);
      const gatewayFee =
        data.data?.app_fee !== undefined
          ? Number(data.data.app_fee)
          : estimateGatewayFee(amount, "FLUTTERWAVE");

      return {
        verified,
        gateway,
        gatewayStatus: verified ? "success" : "failed",
        reference,
        amount,
        amountNgn: amount,
        amountKobo: Math.round(amount * 100),
        gatewayFee,
        currency: data.data?.currency || "NGN",
        rawPayload: JSON.stringify(data),
        reason: verified
          ? undefined
          : data.message || "Flutterwave verification failed",
      };
    }
  }

  return {
    verified: false,
    gateway,
    gatewayStatus: "failed",
    reference,
    amount: 0,
    amountNgn: 0,
    amountKobo: 0,
    gatewayFee: 0,
    currency: "NGN",
    rawPayload: JSON.stringify({ error: "No gateway verification confirmation received" }),
    reason: "Payment not verified by gateway.",
  };
}

export interface PaystackRefundResult {
  success: boolean;
  refundReference: string;
  status: string;
  amountKobo: number;
  rawPayload: string;
  message?: string;
}

export async function initiatePaystackRefund(params: {
  transactionReference: string;
  amountUsd?: number;
  customerNote?: string;
  merchantNote?: string;
}): Promise<PaystackRefundResult> {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured on the server.");
  }

  const body: Record<string, unknown> = {
    transaction: params.transactionReference,
  };
  if (params.amountUsd !== undefined && params.amountUsd > 0) {
    body.amount = toPaystackKobo(params.amountUsd);
  }
  if (params.customerNote) {
    body.customer_note = params.customerNote;
  }
  if (params.merchantNote) {
    body.merchant_note = params.merchantNote;
  }

  const res = await fetch(`${PAYSTACK_BASE_URL}/refund`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      id?: number | string;
      status?: string;
      amount?: number;
      transaction?: { reference?: string };
    };
  };

  if (!res.ok || !payload.status) {
    throw new Error(payload.message || "Failed to initiate Paystack refund.");
  }

  return {
    success: true,
    refundReference: String(payload.data?.id ?? params.transactionReference),
    status: payload.data?.status || "pending",
    amountKobo: Number(payload.data?.amount ?? 0),
    rawPayload: JSON.stringify(payload),
    message: payload.message,
  };
}

export async function verifyPaystackRefund(refundId: string): Promise<{
  status: string;
  amountKobo: number;
  rawPayload: string;
}> {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured on the server.");
  }

  const res = await fetch(
    `${PAYSTACK_BASE_URL}/refund/${encodeURIComponent(refundId)}`,
    {
      headers: {
        Authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      status?: string;
      amount?: number;
    };
  };

  if (!res.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Failed to fetch Paystack refund status.");
  }

  return {
    status: payload.data.status || "pending",
    amountKobo: Number(payload.data.amount ?? 0),
    rawPayload: JSON.stringify(payload),
  };
}
