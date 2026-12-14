import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { calculateDeliveryFee, generateOrderReference } from "@/lib/orders";
import { verifyBachsWebhookSignature } from "@/lib/bachs";
import { signAdminToken, verifyAdminToken } from "@/lib/auth";

describe("KANTO Order & Delivery Calculations", () => {
  const config = {
    defaultDeliveryFee: 15,
    freeShippingThreshold: 120,
    deliveryRulesJson: JSON.stringify([
      { state: "Lagos", fee: 10 },
      { state: "Abuja", fee: 18 },
    ]),
  };

  it("applies state-specific delivery fee below free shipping threshold", () => {
    expect(calculateDeliveryFee(80, "Lagos", config)).toBe(10);
    expect(calculateDeliveryFee(80, "Abuja", config)).toBe(18);
  });

  it("falls back to default delivery fee for unconfigured state", () => {
    expect(calculateDeliveryFee(80, "Kano", config)).toBe(15);
  });

  it("grants free shipping when subtotal meets or exceeds threshold", () => {
    expect(calculateDeliveryFee(120, "Abuja", config)).toBe(0);
    expect(calculateDeliveryFee(245, "Lagos", config)).toBe(0);
  });

  it("generates unique KNT order references", () => {
    const ref1 = generateOrderReference();
    const ref2 = generateOrderReference();
    expect(ref1).toMatch(/^KNT-\d{4}-[A-F0-9]{6}$/);
    expect(ref1).not.toBe(ref2);
  });
});

describe("Bachs.io Webhook Signature Verification", () => {
  it("validates matching HMAC-SHA256 signature and rejects tampered ones", () => {
    const prevSecret = process.env.BACHS_WEBHOOK_SECRET;
    process.env.BACHS_WEBHOOK_SECRET = "whsec_test_kanto_secret";

    const rawBody = JSON.stringify({ event: "collection.succeeded", data: { id: "pay_1" } });
    const sig = crypto
      .createHmac("sha256", "whsec_test_kanto_secret")
      .update(rawBody, "utf8")
      .digest("hex");

    expect(verifyBachsWebhookSignature(rawBody, sig)).toBe(true);
    expect(verifyBachsWebhookSignature(rawBody, `sha256=${sig}`)).toBe(true);
    expect(verifyBachsWebhookSignature(rawBody, "invalid_sig")).toBe(false);
    expect(verifyBachsWebhookSignature(rawBody, null)).toBe(false);

    process.env.BACHS_WEBHOOK_SECRET = prevSecret;
  });
});

describe("Admin JWT Session", () => {
  it("signs and verifies admin token payload", async () => {
    const token = await signAdminToken({
      id: "admin_1",
      email: "admin@kantowears.com",
      name: "Kanto Admin",
      role: "SUPER_ADMIN",
    });

    const verified = await verifyAdminToken(token);
    expect(verified).toEqual({
      id: "admin_1",
      email: "admin@kantowears.com",
      name: "Kanto Admin",
      role: "SUPER_ADMIN",
    });

    expect(await verifyAdminToken("tampered.token.value")).toBeNull();
  });
});
