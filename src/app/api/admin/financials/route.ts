import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { computeInvestorReport } from "@/lib/financials";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "view_analytics" });
  if (error) return error;

  const [orders, expenses, refunds, settlements, products] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.expense.findMany({ orderBy: { expenseDate: "desc" } }),
    prisma.refund.findMany({ orderBy: { refundedAt: "desc" } }),
    prisma.settlement.findMany({ orderBy: { settledAt: "desc" } }),
    prisma.product.findMany({
      include: { variations: { select: { stock: true, productionCost: true } } },
    }),
  ]);

  let inventoryValue = 0;
  let inventoryUnitsRemaining = 0;
  for (const p of products) {
    const unitPrice = p.discountPrice ?? p.price;
    for (const v of p.variations) {
      inventoryUnitsRemaining += v.stock;
      inventoryValue += v.stock * unitPrice;
    }
  }

  const report = computeInvestorReport({
    orders,
    expenses,
    refunds,
    settlements,
    inventoryValue,
    inventoryUnitsRemaining,
  });

  return NextResponse.json({ report });
}
