import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";
import { initiatePaystackRefund } from "@/lib/payments";
import { recordPaymentRefund } from "@/lib/payment-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      amount?: number;
      reason?: string;
      processAtGateway?: boolean;
    };

    const reason = body.reason?.trim();
    if (!reason) {
      return NextResponse.json(
        { error: "A refund reason is required." },
        { status: 400 }
      );
    }

    const paymentTx = await prisma.paymentTransaction.findUnique({
      where: { id },
    });

    if (!paymentTx) {
      return NextResponse.json(
        { error: "Payment transaction not found." },
        { status: 404 }
      );
    }

    const remaining = Number(
      Math.max(0, paymentTx.amount - paymentTx.refundedAmount).toFixed(2)
    );
    const refundAmount =
      body.amount !== undefined && Number.isFinite(Number(body.amount))
        ? Number(Number(body.amount).toFixed(2))
        : remaining;

    if (refundAmount <= 0 || refundAmount > remaining + 0.01) {
      return NextResponse.json(
        {
          error: `Invalid refund amount. Remaining refundable balance is ${remaining.toFixed(
            2
          )}.`,
        },
        { status: 400 }
      );
    }

    let gatewayRef: string | undefined;
    if (
      body.processAtGateway &&
      paymentTx.provider === "PAYSTACK" &&
      process.env.PAYSTACK_SECRET_KEY?.trim()
    ) {
      const gwResult = await initiatePaystackRefund({
        transactionReference: paymentTx.reference,
        amountNgn: refundAmount,
        merchantNote: reason,
      });
      gatewayRef = gwResult.refundReference;
    }

    const updatedTx = await recordPaymentRefund({
      transactionId: paymentTx.id,
      amount: refundAmount,
      reason,
      processedBy: admin.email,
      gatewayReference: gatewayRef,
    });

    await logAdminActivity({
      admin,
      action: "PAYMENT_REFUNDED",
      entityType: "PAYMENT",
      entityId: paymentTx.id,
      details: `Refunded ${refundAmount.toFixed(2)} on ${paymentTx.reference}: ${reason}`,
    });

    return NextResponse.json({ transaction: updatedTx });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process refund.";
    console.error("[POST /api/admin/payments/[id]/refund]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
