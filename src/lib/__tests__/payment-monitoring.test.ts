import { describe, expect, it } from "vitest";
import {
  computePaymentAnalytics,
  computePaymentExpiry,
  isPaymentExpired,
  mapPaystackResponseToStatus,
  normalizePaymentStatus,
} from "@/lib/payment-monitoring";
import { buildInitialPaymentData } from "@/lib/payment-service";

describe("Centralized Payment Monitoring & Analytics", () => {
  it("classifies Paystack responses into Successful, Processing, Declined, Failed, Abandoned, and Refunded", () => {
    expect(
      mapPaystackResponseToStatus({ gatewayStatus: "success" }).status
    ).toBe("SUCCESSFUL");

    expect(
      mapPaystackResponseToStatus({ gatewayStatus: "pending" }).status
    ).toBe("PROCESSING");

    expect(
      mapPaystackResponseToStatus({ gatewayStatus: "abandoned" }).status
    ).toBe("ABANDONED");

    expect(
      mapPaystackResponseToStatus({ gatewayStatus: "reversed" }).status
    ).toBe("REFUNDED");

    const declined = mapPaystackResponseToStatus({
      gatewayStatus: "failed",
      gatewayResponse: "Declined by issuing bank - Insufficient funds",
    });
    expect(declined.status).toBe("DECLINED");
    expect(declined.failureReason).toContain("Insufficient funds");

    const failed = mapPaystackResponseToStatus({
      gatewayStatus: "failed",
      gatewayResponse: "Gateway timeout occurred",
    });
    expect(failed.status).toBe("FAILED");
    expect(failed.failureReason).toContain("Gateway timeout");
  });

  it("normalizes legacy SUCCEEDED status to SUCCESSFUL", () => {
    expect(normalizePaymentStatus("SUCCEEDED")).toBe("SUCCESSFUL");
    expect(normalizePaymentStatus("PARTIALLY_REFUNDED")).toBe(
      "PARTIALLY_REFUNDED"
    );
  });

  it("marks only expired PENDING attempts as ABANDONED and never overwrites PROCESSING, DECLINED, FAILED, or SUCCESSFUL", () => {
    const initiatedAt = new Date("2026-12-17T10:00:00Z");
    const expiresAt = computePaymentExpiry(initiatedAt, 30);

    // Within 30-minute window -> not expired
    expect(
      isPaymentExpired({
        status: "PENDING",
        initiatedAt,
        expiresAt,
        now: new Date("2026-12-17T10:15:00Z"),
      })
    ).toBe(false);

    // Past 30-minute window -> expired (ABANDONED)
    expect(
      isPaymentExpired({
        status: "PENDING",
        initiatedAt,
        expiresAt,
        now: new Date("2026-12-17T10:35:00Z"),
      })
    ).toBe(true);

    // Non-PENDING statuses must never be classified as abandoned by expiry sweep
    for (const status of ["PROCESSING", "DECLINED", "FAILED", "SUCCESSFUL", "REFUNDED"]) {
      expect(
        isPaymentExpired({
          status,
          initiatedAt,
          expiresAt,
          now: new Date("2026-12-17T12:00:00Z"),
        })
      ).toBe(false);
    }
  });

  it("computes payment analytics strictly from actual records and excludes non-successful attempts from revenue", () => {
    const summary = computePaymentAnalytics([
      { status: "SUCCESSFUL", amount: 200, refundedAmount: 0 },
      { status: "PARTIALLY_REFUNDED", amount: 150, refundedAmount: 50 },
      { status: "REFUNDED", amount: 100, refundedAmount: 100 },
      { status: "PENDING", amount: 300, refundedAmount: 0 },
      { status: "PROCESSING", amount: 120, refundedAmount: 0 },
      { status: "ABANDONED", amount: 80, refundedAmount: 0 },
      { status: "DECLINED", amount: 90, refundedAmount: 0 },
      { status: "FAILED", amount: 60, refundedAmount: 0 },
    ]);

    expect(summary.totalAttempts).toBe(8);
    expect(summary.successfulPayments).toBe(1);
    expect(summary.pendingPayments).toBe(2); // 1 PENDING + 1 PROCESSING
    expect(summary.processingPayments).toBe(1);
    expect(summary.abandonedPayments).toBe(1);
    expect(summary.failedPayments).toBe(1);
    expect(summary.declinedPayments).toBe(1);
    expect(summary.failedAndDeclinedPayments).toBe(2);
    expect(summary.refundedPayments).toBe(1);
    expect(summary.partiallyRefundedPayments).toBe(1);
    // Revenue = 200 + (150 - 50) + (100 - 100) = 300
    expect(summary.totalCollectedRevenue).toBe(300);
    // Refunded = 50 + 100 = 150
    expect(summary.totalRefundedAmount).toBe(150);
  });

  it("records separate payment attempts for retries linked to the same order", () => {
    const attempt1 = buildInitialPaymentData({
      orderId: "ord_123",
      orderReference: "KNT-2026-ABC123",
      customerName: "Ada Lovelace",
      customerEmail: "ada@example.com",
      customerPhone: "+2348000000000",
      provider: "PAYSTACK",
      reference: "PAY-KNT-2026-ABC123-0001",
      amount: 120,
      currency: "NGN",
    });

    const attempt2 = buildInitialPaymentData({
      orderId: "ord_123",
      orderReference: "KNT-2026-ABC123",
      customerName: "Ada Lovelace",
      customerEmail: "ada@example.com",
      customerPhone: "+2348000000000",
      provider: "PAYSTACK",
      reference: "PAY-KNT-2026-ABC123-0002",
      amount: 120,
      currency: "NGN",
      note: "Retry payment attempt initiated",
      changedBy: "CHECKOUT_RETRY",
    });

    expect(attempt1.orderId).toBe(attempt2.orderId);
    expect(attempt1.orderReference).toBe(attempt2.orderReference);
    expect(attempt1.reference).not.toBe(attempt2.reference);
    expect(attempt1.status).toBe("PENDING");
    expect(attempt2.status).toBe("PENDING");
    expect(attempt2.statusHistory.create.changedBy).toBe("CHECKOUT_RETRY");
  });
});
