import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";
import { initiatePaystackRefund } from "@/lib/payments";
import { updateOrderStatusWithInventory } from "@/lib/orders";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      reason?: string;
      amountNgn?: number;
      amountUsd?: number;
      restoreStock?: boolean;
    };

    const reason = body.reason?.trim() || "Customer refund requested";
    const restoreStock = Boolean(body.restoreStock);

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        payments: {
          where: { status: "SUCCEEDED" },
          orderBy: { verifiedAt: "desc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus !== "PAID") {
      return NextResponse.json(
        { error: "Only paid orders can be refunded." },
        { status: 400 }
      );
    }

    const paidTx = order.payments[0];
    if (!paidTx) {
      return NextResponse.json(
        { error: "No verified payment transaction found for this order." },
        { status: 400 }
      );
    }

    let paystackRefundRef: string | null = null;
    if (paidTx.provider === "PAYSTACK") {
      const requestedAmount = body.amountNgn ?? body.amountUsd;
      const refundResult = await initiatePaystackRefund({
        transactionReference: paidTx.reference,
        amountNgn:
          requestedAmount && requestedAmount > 0 && requestedAmount < order.totalAmount
            ? requestedAmount
            : undefined,
        customerNote: reason,
        merchantNote: `Initiated by ${admin.email} for ${order.orderReference}`,
      });
      paystackRefundRef = refundResult.refundReference;
    }

    // Do NOT automatically restore inventory unless admin explicitly confirms returned items were received & accepted
    const updatedOrder = await updateOrderStatusWithInventory({
      orderId: order.id,
      newStatus: "REFUNDED",
      note: paystackRefundRef
        ? `${reason} (Paystack Refund ID: ${paystackRefundRef})`
        : reason,
      changedBy: admin.email,
      restoreStock,
    });

    await prisma.paymentTransaction.update({
      where: { id: paidTx.id },
      data: {
        status: "REFUNDED",
      },
    });

    await logAdminActivity({
      admin,
      action: "PAYSTACK_REFUND_INITIATED",
      entityType: "ORDER",
      entityId: order.id,
      details: `Order ${order.orderReference} refunded via ${paidTx.provider} (${paidTx.reference})${
        paystackRefundRef ? ` [Refund ID: ${paystackRefundRef}]` : ""
      }${restoreStock ? " (returned stock restored)" : " (stock not restored)"}`,
    });

    return NextResponse.json({
      refunded: true,
      paystackRefundRef,
      order: updatedOrder,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process refund";
    console.error("[POST /api/admin/orders/[id]/refund]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
