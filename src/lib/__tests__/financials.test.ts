import { describe, expect, it } from "vitest";
import {
  computeGrossProfitMarginPct,
  computeInvestorReport,
} from "@/lib/financials";
import {
  estimateGatewayFee,
  verifyFlutterwaveSignature,
  verifyWithPaymentGateway,
} from "@/lib/payments";

describe("Investor Financial & Profit Reporting", () => {
  it("computes gross profit, gross margin (55.56%), operating profit, and breakdowns", () => {
    // Mirrors the exact 100 shirts example:
    // Revenue = 4,500,000; COGS = 2,000,000; Gross Profit = 2,500,000 (55.56%)
    // Gateway fees = 90,000; Advertising = 300,000; Logistics = 150,000; Office = 200,000
    // Operating Profit = 1,760,000
    const report = computeInvestorReport({
      orders: [
        {
          id: "ord_1",
          orderReference: "KNT-2026-000001",
          totalAmount: 4500000,
          subtotal: 4500000,
          transportCharge: 0,
          totalCost: 2000000,
          grossProfit: 2500000,
          gatewayFee: 90000,
          status: "PROCESSING",
          paymentStatus: "PAID",
          country: "NG",
          createdAt: "2026-12-15T10:00:00Z",
          items: [
            {
              productId: "prod_cuban",
              productName: "Kanto Cuban Shirt",
              sku: "KNT-CUB-BRN-XL",
              size: "XL",
              colorway: "Brown",
              quantity: 100,
              unitPrice: 45000,
              unitCost: 20000,
              lineTotal: 4500000,
              lineCost: 2000000,
              grossProfit: 2500000,
            },
          ],
        },
        // Unpaid order must NOT be included in verified revenue or profit
        {
          id: "ord_unpaid",
          orderReference: "KNT-2026-UNPAID",
          totalAmount: 90000,
          subtotal: 90000,
          transportCharge: 0,
          totalCost: 40000,
          grossProfit: 50000,
          gatewayFee: 0,
          status: "PENDING",
          paymentStatus: "UNPAID",
          country: "NG",
          createdAt: "2026-12-15T11:00:00Z",
          items: [],
        },
      ],
      expenses: [
        {
          id: "exp_1",
          category: "ADVERTISING",
          description: "Meta Ads",
          amount: 300000,
          expenseDate: "2026-12-10T00:00:00Z",
        },
        {
          id: "exp_2",
          category: "LOGISTICS",
          description: "Interstate Dispatch",
          amount: 150000,
          expenseDate: "2026-12-11T00:00:00Z",
        },
        {
          id: "exp_3",
          category: "RENT",
          description: "Office & Operating",
          amount: 200000,
          expenseDate: "2026-12-12T00:00:00Z",
        },
      ],
      refunds: [],
      settlements: [
        {
          id: "stl_1",
          gateway: "PAYSTACK",
          grossAmount: 4500000,
          gatewayFees: 90000,
          settledAmount: 4410000,
          status: "SETTLED",
          settledAt: "2026-12-15T12:00:00Z",
        },
      ],
      inventoryValue: 1000000,
      inventoryUnitsRemaining: 50,
      now: new Date("2026-12-15T15:00:00Z"),
    });

    expect(report.revenue).toBe(4500000);
    expect(report.cogs).toBe(2000000);
    expect(report.grossProfit).toBe(2500000);
    expect(report.grossProfitMarginPct).toBe(55.56);
    expect(report.gatewayFees).toBe(90000);
    expect(report.operatingExpensesTotal).toBe(650000);
    expect(report.netOperatingProfit).toBe(1760000);
    expect(report.costPerOutfit).toBe(20000);
    expect(report.totalUnitsSold).toBe(100);
    expect(report.totalSettledToBank).toBe(4410000);
    expect(report.pendingSettlementAmount).toBe(0);
    expect(report.salesBySize[0]).toMatchObject({ size: "XL", units: 100 });
    expect(report.salesByColor[0]).toMatchObject({ color: "Brown", units: 100 });
    expect(report.salesByCountry[0]).toMatchObject({ country: "NG", orders: 1 });
  });

  it("handles zero revenue without NaN", () => {
    expect(computeGrossProfitMarginPct(0, 0)).toBe(0);
  });
});

describe("Backend Payment Verification & Fees", () => {
  it("estimates Paystack and Flutterwave fees", () => {
    expect(estimateGatewayFee(100, "PAYSTACK")).toBe(1.5);
    expect(estimateGatewayFee(100, "FLUTTERWAVE")).toBe(1.4);
  });

  it("rejects unverified payments when gateway confirmation is missing or failed", async () => {
    const missing = await verifyWithPaymentGateway({
      gateway: "PAYSTACK",
      reference: "PAY-TEST-1",
      expectedAmount: 100,
    });
    expect(missing.verified).toBe(false);

    const failed = await verifyWithPaymentGateway({
      gateway: "FLUTTERWAVE",
      reference: "PAY-TEST-2",
      expectedAmount: 100,
      sandboxOutcome: "failed",
    });
    expect(failed.verified).toBe(false);
  });

  it("rejects Flutterwave webhook calls without valid verif-hash", () => {
    expect(verifyFlutterwaveSignature(null)).toBe(false);
  });
});
