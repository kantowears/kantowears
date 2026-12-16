import crypto from "crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  generatePaymentReference,
  initializePaystackTransaction,
  initiatePaystackRefund,
  toPaystackKobo,
  verifyPaystackSignature,
  verifyPaystackWebhookTimestamp,
  verifyWithPaymentGateway,
} from "@/lib/payments";

describe("Paystack Core Helpers & Verification", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      PAYSTACK_SECRET_KEY: "sk_test_mock_secret_key",
      PAYSTACK_WEBHOOK_SECRET: "whsec_test_mock_webhook_secret",
      NEXT_PUBLIC_USD_TO_NGN_RATE: "1600",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("converts USD-base amount to NGN kobo accurately (e.g. ₦25,000 -> 2,500,000 kobo)", () => {
    // 15.625 USD * 1600 = 25,000 NGN = 2,500,000 kobo
    expect(toPaystackKobo(15.625)).toBe(2_500_000);
    expect(toPaystackKobo(100)).toBe(16_000_000);
  });

  it("generates unique PAY-prefixed transaction references", () => {
    const r1 = generatePaymentReference("KNT-2026-ABC123");
    const r2 = generatePaymentReference("KNT-2026-ABC123");
    expect(r1).toMatch(/^PAY-KNT-2026-ABC123-[A-F0-9]{8}$/);
    expect(r1).not.toBe(r2);
  });

  it("initializes Paystack transaction with NGN currency and kobo amount", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          message: "Authorization URL created",
          data: {
            authorization_url: "https://checkout.paystack.com/test123",
            access_code: "acc_123",
            reference: "PAY-KNT-2026-001",
          },
        }),
        { status: 200 }
      )
    );

    const res = await initializePaystackTransaction({
      email: "customer@example.com",
      amountUsd: 15.625,
      reference: "PAY-KNT-2026-001",
      callbackUrl: "https://www.kantoluxuryfashion.shop/checkout/payment",
      metadata: { orderReference: "KNT-2026-001" },
    });

    expect(res.authorizationUrl).toBe("https://checkout.paystack.com/test123");
    expect(res.amountKobo).toBe(2_500_000);
    expect(res.currency).toBe("NGN");

    const [, init] = fetchMock.mock.calls[0];
    const sentBody = JSON.parse(String(init?.body));
    expect(sentBody.amount).toBe(2_500_000);
    expect(sentBody.currency).toBe("NGN");
    expect(sentBody.email).toBe("customer@example.com");
  });

  it("verifies a successful Paystack transaction with exact amount, currency, and reference", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          data: {
            status: "success",
            reference: "PAY-KNT-2026-001",
            amount: 2_500_000,
            fees: 37500,
            currency: "NGN",
            metadata: { orderReference: "KNT-2026-001" },
          },
        }),
        { status: 200 }
      )
    );

    const result = await verifyWithPaymentGateway({
      gateway: "PAYSTACK",
      reference: "PAY-KNT-2026-001",
      expectedAmount: 15.625,
      expectedOrderReference: "KNT-2026-001",
    });

    expect(result.verified).toBe(true);
    expect(result.gatewayStatus).toBe("success");
    expect(result.currency).toBe("NGN");
    expect(result.amountKobo).toBe(2_500_000);
  });

  it("rejects failed, abandoned, and pending Paystack transactions", async () => {
    for (const status of ["failed", "abandoned", "pending"] as const) {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: true,
            data: {
              status,
              reference: "PAY-KNT-2026-001",
              amount: 2_500_000,
              currency: "NGN",
            },
          }),
          { status: 200 }
        )
      );

      const res = await verifyWithPaymentGateway({
        gateway: "PAYSTACK",
        reference: "PAY-KNT-2026-001",
        expectedAmount: 15.625,
      });

      expect(res.verified).toBe(false);
      expect(res.gatewayStatus).toBe(status);
    }
  });

  it("rejects incorrect transaction amount, currency, or order mismatch", async () => {
    // Wrong amount
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          data: {
            status: "success",
            reference: "PAY-KNT-2026-001",
            amount: 100_000,
            currency: "NGN",
          },
        }),
        { status: 200 }
      )
    );
    const wrongAmount = await verifyWithPaymentGateway({
      gateway: "PAYSTACK",
      reference: "PAY-KNT-2026-001",
      expectedAmount: 15.625,
    });
    expect(wrongAmount.verified).toBe(false);
    expect(wrongAmount.gatewayStatus).toBe("mismatch");

    // Wrong currency
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          data: {
            status: "success",
            reference: "PAY-KNT-2026-001",
            amount: 2_500_000,
            currency: "USD",
          },
        }),
        { status: 200 }
      )
    );
    const wrongCurrency = await verifyWithPaymentGateway({
      gateway: "PAYSTACK",
      reference: "PAY-KNT-2026-001",
      expectedAmount: 15.625,
    });
    expect(wrongCurrency.verified).toBe(false);
    expect(wrongCurrency.gatewayStatus).toBe("mismatch");

    // Wrong order metadata
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          data: {
            status: "success",
            reference: "PAY-KNT-2026-001",
            amount: 2_500_000,
            currency: "NGN",
            metadata: { orderReference: "KNT-OTHER" },
          },
        }),
        { status: 200 }
      )
    );
    const wrongOrder = await verifyWithPaymentGateway({
      gateway: "PAYSTACK",
      reference: "PAY-KNT-2026-001",
      expectedAmount: 15.625,
      expectedOrderReference: "KNT-2026-001",
    });
    expect(wrongOrder.verified).toBe(false);
    expect(wrongOrder.gatewayStatus).toBe("mismatch");
  });

  it("verifies Paystack HMAC-SHA512 webhook signatures and rejects invalid/expired ones", () => {
    const body = JSON.stringify({ event: "charge.success", data: { reference: "PAY-1" } });
    const validSig = crypto
      .createHmac("sha512", "whsec_test_mock_webhook_secret")
      .update(body, "utf8")
      .digest("hex");

    expect(verifyPaystackSignature(body, validSig)).toBe(true);
    expect(verifyPaystackSignature(body, "invalid-short")).toBe(false);
    expect(verifyPaystackSignature(body, validSig.replace(/^./, "0"))).toBe(false);
    expect(verifyPaystackSignature(body, null)).toBe(false);

    const nowSec = Math.floor(Date.now() / 1000);
    expect(verifyPaystackWebhookTimestamp(String(nowSec))).toBe(true);
    expect(verifyPaystackWebhookTimestamp(String(nowSec - 600), 300)).toBe(false);
  });

  it("initiates Paystack refund with transaction reference", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          message: "Refund has been queued for processing",
          data: {
            id: 987654,
            status: "pending",
            amount: 2_500_000,
          },
        }),
        { status: 200 }
      )
    );

    const refund = await initiatePaystackRefund({
      transactionReference: "PAY-KNT-2026-001",
      customerNote: "Size exchange refund",
    });

    expect(refund.success).toBe(true);
    expect(refund.refundReference).toBe("987654");
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(String(init?.body)).transaction).toBe("PAY-KNT-2026-001");
  });
});

describe("Paystack Webhook Route Handler", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      PAYSTACK_SECRET_KEY: "sk_test_mock_secret_key",
      PAYSTACK_WEBHOOK_SECRET: "whsec_test_mock_webhook_secret",
      NEXT_PUBLIC_USD_TO_NGN_RATE: "1600",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("rejects webhook requests with invalid Paystack-Signature", async () => {
    const { POST } = await import("@/app/api/webhooks/paystack/route");
    const req = new NextRequest("http://localhost:3000/api/webhooks/paystack", {
      method: "POST",
      headers: {
        "paystack-signature": "bad-signature",
        "content-type": "application/json",
      },
      body: JSON.stringify({ event: "charge.success" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("handles duplicate webhook deliveries idempotently without double-processing", async () => {
    const findUniqueMock = vi.fn().mockResolvedValue({
      id: "ptx_1",
      orderId: "ord_1",
      reference: "PAY-KNT-2026-001",
      order: {
        id: "ord_1",
        orderReference: "KNT-2026-001",
        totalAmount: 15.625,
        paymentStatus: "PAID",
        stockDeducted: true,
        status: "PROCESSING",
      },
    });

    vi.doMock("@/lib/prisma", () => ({
      prisma: {
        paymentTransaction: {
          findUnique: findUniqueMock,
        },
      },
    }));

    const { POST } = await import("@/app/api/webhooks/paystack/route");
    const rawBody = JSON.stringify({
      event: "charge.success",
      data: {
        reference: "PAY-KNT-2026-001",
        status: "success",
        amount: 2_500_000,
        currency: "NGN",
      },
    });
    const sig = crypto
      .createHmac("sha512", "whsec_test_mock_webhook_secret")
      .update(rawBody, "utf8")
      .digest("hex");

    const req = new NextRequest("http://localhost:3000/api/webhooks/paystack", {
      method: "POST",
      headers: {
        "paystack-signature": sig,
        "content-type": "application/json",
      },
      body: rawBody,
    });

    const res = await POST(req);
    const json = (await res.json()) as { received: boolean; alreadyProcessed?: boolean };
    expect(res.status).toBe(200);
    expect(json.received).toBe(true);
    expect(json.alreadyProcessed).toBe(true);
  });
});
