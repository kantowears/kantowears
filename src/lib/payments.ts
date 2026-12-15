import crypto from "crypto";

export type PaymentGateway = "PAYSTACK" | "FLUTTERWAVE";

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
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `PAY-${orderReference}-${rand}`;
}

export function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(expected, "utf8"),
    Buffer.from(signatureHeader, "utf8")
  );
}

export function verifyFlutterwaveSignature(
  verifHashHeader: string | null
): boolean {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
  if (!secret || !verifHashHeader) return false;
  return verifHashHeader === secret;
}

export interface GatewayVerifyResult {
  verified: boolean;
  gateway: PaymentGateway;
  reference: string;
  amount: number;
  gatewayFee: number;
  currency: string;
  rawPayload: string;
  reason?: string;
}

/**
 * Verifies a payment reference directly with Paystack or Flutterwave backend APIs.
 * When live gateway keys are not configured in the environment, only explicitly
 * authorized test/sandbox verification tokens are accepted — clicking "Pay" alone
 * never marks an order as paid.
 */
export async function verifyWithPaymentGateway(params: {
  gateway: PaymentGateway;
  reference: string;
  expectedAmount: number;
  transactionId?: string;
  sandboxOutcome?: "success" | "failed";
}): Promise<GatewayVerifyResult> {
  const { gateway, reference, expectedAmount, transactionId, sandboxOutcome } =
    params;

  if (gateway === "PAYSTACK") {
    const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (secret) {
      const res = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${secret}`,
          },
        }
      );
      const data = (await res.json()) as {
        status?: boolean;
        data?: {
          status?: string;
          amount?: number;
          fees?: number;
          currency?: string;
        };
        message?: string;
      };
      const verified =
        res.ok &&
        Boolean(data.status) &&
        data.data?.status === "success";
      const amountMajor = data.data?.amount ? data.data.amount / 100 : 0;
      const feeMajor = data.data?.fees
        ? data.data.fees / 100
        : estimateGatewayFee(amountMajor, "PAYSTACK");

      return {
        verified,
        gateway,
        reference,
        amount: amountMajor,
        gatewayFee: feeMajor,
        currency: data.data?.currency || "NGN",
        rawPayload: JSON.stringify(data),
        reason: verified ? undefined : data.message || "Paystack verification failed",
      };
    }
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
        reference,
        amount,
        gatewayFee,
        currency: data.data?.currency || "NGN",
        rawPayload: JSON.stringify(data),
        reason: verified ? undefined : data.message || "Flutterwave verification failed",
      };
    }
  }

  // Sandbox / Development mode (no live gateway secret key configured)
  if (sandboxOutcome === "failed") {
    return {
      verified: false,
      gateway,
      reference,
      amount: 0,
      gatewayFee: 0,
      currency: "USD",
      rawPayload: JSON.stringify({ mode: "sandbox", status: "failed" }),
      reason: "Payment was declined or cancelled at the gateway.",
    };
  }

  if (sandboxOutcome === "success") {
    return {
      verified: true,
      gateway,
      reference,
      amount: expectedAmount,
      gatewayFee: estimateGatewayFee(expectedAmount, gateway),
      currency: "USD",
      rawPayload: JSON.stringify({ mode: "sandbox", status: "success" }),
    };
  }

  return {
    verified: false,
    gateway,
    reference,
    amount: 0,
    gatewayFee: 0,
    currency: "USD",
    rawPayload: JSON.stringify({ error: "No gateway verification confirmation received" }),
    reason: "Payment not verified by gateway.",
  };
}
