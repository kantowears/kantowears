import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { confirmOrderPayment } from "@/lib/orders";
import { logAdminActivity } from "@/lib/activity";
import { PaymentGateway, verifyWithPaymentGateway } from "@/lib/payments";
import { mapPaystackResponseToStatus } from "@/lib/payment-monitoring";
import { recordPaymentAttemptOutcome } from "@/lib/payment-service";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const paymentTx = await prisma.paymentTransaction.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!paymentTx) {
      return NextResponse.json(
        { error: "Payment transaction not found." },
        { status: 404 }
      );
    }

    const gateway = (paymentTx.provider || "PAYSTACK") as PaymentGateway;
    const expectedAmount = paymentTx.order?.totalAmount ?? paymentTx.amount;

    const verification = await verifyWithPaymentGateway({
      gateway,
      reference: paymentTx.reference,
      expectedAmount,
      expectedOrderReference:
        paymentTx.order?.orderReference ?? paymentTx.orderReference ?? undefined,
    });

    if (verification.verified && paymentTx.orderId) {
      await confirmOrderPayment({
        orderId: paymentTx.orderId,
        transactionRef: paymentTx.reference,
        amount: verification.amount,
        gatewayFee: verification.gatewayFee,
        paymentMethod: verification.paymentMethod,
        gatewayStatus: verification.gatewayStatus,
        completedAt: verification.completedAt,
        rawPayload: verification.rawPayload,
        changedBy: `ADMIN_VERIFY:${admin.email}`,
      });

      await logAdminActivity({
        admin,
        action: "PAYMENT_VERIFIED",
        entityType: "PAYMENT",
        entityId: paymentTx.id,
        details: `Verified payment ${paymentTx.reference} (${gateway})`,
      });

      return NextResponse.json({ verified: true, status: "SUCCESSFUL" });
    }

    const nextStatus =
      verification.canonicalStatus ??
      (verification.gatewayStatus === "pending"
        ? "PROCESSING"
        : verification.gatewayStatus === "abandoned"
        ? "ABANDONED"
        : mapPaystackResponseToStatus({
            gatewayStatus: verification.gatewayStatus,
            gatewayResponse: verification.reason,
          }).status);

    await recordPaymentAttemptOutcome({
      transactionId: paymentTx.id,
      status: nextStatus,
      gatewayStatus: verification.gatewayStatus,
      paymentMethod: verification.paymentMethod,
      failureReason: verification.failureReason || verification.reason,
      rawPayload: verification.rawPayload,
      changedBy: `ADMIN_VERIFY:${admin.email}`,
      note: verification.reason || `Manual verification returned ${nextStatus}`,
    });

    return NextResponse.json({
      verified: false,
      status: nextStatus,
      reason: verification.reason,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify payment.";
    console.error("[POST /api/admin/payments/[id]/verify]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
