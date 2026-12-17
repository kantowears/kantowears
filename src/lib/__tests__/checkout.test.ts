import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockBusPark = {
  id: "park_1",
  name: "Jibowu Terminal",
  state: "Lagos",
  city: "Yaba",
  address: "123 Ikorodu Road",
  contactInfo: "+2348000000000",
  pickupInstructions: "Show order reference at counter",
  transportCharge: 5000,
  isActive: true,
  isApproved: true,
};

const mockProduct = {
  id: "prod_1",
  slug: "obsidian-agbada",
  name: "Obsidian Agbada",
  price: 150000,
  discountPrice: null,
  productionCost: 60000,
  colorway: "Obsidian Black",
  isPublished: true,
  variations: [
    {
      id: "var_1",
      productId: "prod_1",
      size: "L",
      color: "Default",
      sku: "KNT-AGB-L",
      stock: 5,
      productionCost: null,
    },
  ],
};

function makeCheckoutRequest(body: unknown) {
  return new NextRequest("https://www.kantoluxuryfashion.shop/api/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/checkout", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      PAYSTACK_SECRET_KEY: "sk_test_mock_secret_key",
      NEXT_PUBLIC_SITE_URL: "https://www.kantoluxuryfashion.shop",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("batches product lookup, creates order atomically without interactive $transaction, and returns Paystack authorizationUrl", async () => {
    const busParkFindUnique = vi.fn().mockResolvedValue(mockBusPark);
    const productFindMany = vi.fn().mockResolvedValue([mockProduct]);
    const orderCreate = vi.fn().mockImplementation(async ({ data }) => ({
      id: "ord_1",
      orderReference: data.orderReference,
      customerEmail: data.customerEmail,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      busParkName: data.busParkName,
      totalAmount: data.totalAmount,
      items: [{ id: "oi_1" }],
    }));
    const paymentUpdate = vi.fn().mockResolvedValue({});
    const transactionSpy = vi.fn();

    vi.doMock("@/lib/prisma", () => ({
      prisma: {
        busPark: { findUnique: busParkFindUnique },
        product: { findMany: productFindMany },
        order: { create: orderCreate },
        paymentTransaction: { update: paymentUpdate },
        $transaction: transactionSpy,
      },
    }));

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          message: "Authorization URL created",
          data: {
            authorization_url: "https://checkout.paystack.com/live-auth",
            access_code: "acc_live",
            reference: "PAY-REF",
          },
        }),
        { status: 200 }
      )
    );

    const { POST } = await import("@/app/api/checkout/route");
    const res = await POST(
      makeCheckoutRequest({
        customerName: "Adaeze Okafor",
        customerEmail: "adaeze@example.com",
        customerPhone: "+2348012345678",
        busParkId: "park_1",
        busParkConfirmed: true,
        gateway: "PAYSTACK",
        items: [{ productId: "prod_1", size: "L", quantity: 1 }],
      })
    );

    const json = (await res.json()) as {
      authorizationUrl?: string;
      totalAmount?: number;
      amountNgn?: number;
      amountKobo?: number;
    };

    expect(res.status).toBe(200);
    expect(transactionSpy).not.toHaveBeenCalled();
    expect(productFindMany).toHaveBeenCalledTimes(1);
    expect(orderCreate).toHaveBeenCalledTimes(1);
    expect(json.authorizationUrl).toBe("https://checkout.paystack.com/live-auth");
    expect(json.totalAmount).toBe(155000);
    expect(json.amountNgn).toBe(155000);
    expect(json.amountKobo).toBe(15500000);
  });

  it("still returns 200 authorizationUrl even if persisting checkoutUrl fails", async () => {
    vi.doMock("@/lib/prisma", () => ({
      prisma: {
        busPark: { findUnique: vi.fn().mockResolvedValue(mockBusPark) },
        product: { findMany: vi.fn().mockResolvedValue([mockProduct]) },
        order: {
          create: vi.fn().mockImplementation(async ({ data }) => ({
            id: "ord_1",
            orderReference: data.orderReference,
            customerEmail: data.customerEmail,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            busParkName: data.busParkName,
            totalAmount: data.totalAmount,
            items: [{ id: "oi_1" }],
          })),
        },
        paymentTransaction: {
          update: vi.fn().mockRejectedValue(new Error("Transient DB hiccup")),
        },
      },
    }));

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: true,
          data: {
            authorization_url: "https://checkout.paystack.com/live-auth-2",
            access_code: "acc_2",
            reference: "PAY-REF-2",
          },
        }),
        { status: 200 }
      )
    );

    const { POST } = await import("@/app/api/checkout/route");
    const res = await POST(
      makeCheckoutRequest({
        customerName: "Adaeze Okafor",
        customerEmail: "adaeze@example.com",
        customerPhone: "+2348012345678",
        busParkId: "park_1",
        busParkConfirmed: true,
        gateway: "PAYSTACK",
        items: [{ productId: "prod_1", size: "L", quantity: 1 }],
      })
    );

    const json = (await res.json()) as { authorizationUrl?: string };
    expect(res.status).toBe(200);
    expect(json.authorizationUrl).toBe("https://checkout.paystack.com/live-auth-2");
  });

  it("returns 502 instead of 500 when Paystack fails and status update also fails", async () => {
    vi.doMock("@/lib/prisma", () => ({
      prisma: {
        busPark: { findUnique: vi.fn().mockResolvedValue(mockBusPark) },
        product: { findMany: vi.fn().mockResolvedValue([mockProduct]) },
        order: {
          create: vi.fn().mockImplementation(async ({ data }) => ({
            id: "ord_1",
            orderReference: data.orderReference,
            customerEmail: data.customerEmail,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            busParkName: data.busParkName,
            totalAmount: data.totalAmount,
            items: [{ id: "oi_1" }],
          })),
        },
        paymentTransaction: {
          update: vi.fn().mockRejectedValue(new Error("DB write failed")),
        },
      },
    }));

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Bad Gateway", { status: 502 })
    );

    const { POST } = await import("@/app/api/checkout/route");
    const res = await POST(
      makeCheckoutRequest({
        customerName: "Adaeze Okafor",
        customerEmail: "adaeze@example.com",
        customerPhone: "+2348012345678",
        busParkId: "park_1",
        busParkConfirmed: true,
        gateway: "PAYSTACK",
        items: [{ productId: "prod_1", size: "L", quantity: 1 }],
      })
    );

    const json = (await res.json()) as { error?: string };
    expect(res.status).toBe(502);
    expect(json.error).toBe("Unable to connect to Paystack checkout. Please try again.");
  });

  it("rejects non-finite quantity with 400 instead of crashing with 500", async () => {
    vi.doMock("@/lib/prisma", () => ({
      prisma: {
        busPark: { findUnique: vi.fn().mockResolvedValue(mockBusPark) },
      },
    }));

    const { POST } = await import("@/app/api/checkout/route");
    const res = await POST(
      makeCheckoutRequest({
        customerName: "Adaeze Okafor",
        customerEmail: "adaeze@example.com",
        customerPhone: "+2348012345678",
        busParkId: "park_1",
        busParkConfirmed: true,
        gateway: "PAYSTACK",
        items: [{ productId: "prod_1", size: "L", quantity: "invalid" }],
      })
    );

    expect(res.status).toBe(400);
  });
});
