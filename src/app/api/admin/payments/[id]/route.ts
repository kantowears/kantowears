import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { normalizePaymentStatus } from "@/lib/payment-monitoring";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  const { id } = await context.params;

  const tx = await prisma.paymentTransaction.findUnique({
    where: { id },
    include: {
      order: {
        include: {
          items: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
      },
      refunds: {
        orderBy: { refundedAt: "desc" },
      },
    },
  });

  if (!tx) {
    return NextResponse.json(
      { error: "Payment transaction not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    transaction: {
      ...tx,
      status: normalizePaymentStatus(tx.status),
      customerName: tx.customerName || tx.order?.customerName || "Unknown",
      customerEmail: tx.customerEmail || tx.order?.customerEmail || "",
      customerPhone: tx.customerPhone || tx.order?.customerPhone || "",
      orderReference: tx.orderReference || tx.order?.orderReference || null,
    },
  });
}
