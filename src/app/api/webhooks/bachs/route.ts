import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyBachsWebhookSignature } from "@/lib/bachs";
import { confirmOrderPayment } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/email";

interface BachsWebhookPayload {
  event?: string;
  type?: string;
  data?: {
    id?: string;
    session_id?: string;
    reference?: string;
    amount?: number;
    status?: string;
    metadata?: {
      order_reference?: string;
    };
  };
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-bachs-signature");

    if (!verifyBachsWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as BachsWebhookPayload;
    const eventType = payload.event || payload.type || "";
    const txRef =
      payload.data?.session_id ||
      payload.data?.id ||
      payload.data?.reference ||
      "";
    const orderRef = payload.data?.metadata?.order_reference;

    const txRecord = txRef
      ? await prisma.paymentTransaction.findUnique({
          where: { reference: txRef },
          include: { order: { include: { items: true } } },
        })
      : orderRef
      ? await prisma.paymentTransaction.findFirst({
          where: { order: { orderReference: orderRef } },
          orderBy: { createdAt: "desc" },
          include: { order: { include: { items: true } } },
        })
      : null;

    if (!txRecord) {
      return NextResponse.json(
        { error: "Matching transaction not found" },
        { status: 404 }
      );
    }

    if (
      eventType === "collection.succeeded" ||
      eventType === "checkout.completed" ||
      eventType === "payment.succeeded"
    ) {
      const amountFromPayload =
        typeof payload.data?.amount === "number"
          ? payload.data.amount > txRecord.order.totalAmount * 10
            ? payload.data.amount / 100
            : payload.data.amount
          : txRecord.order.totalAmount;

      const result = await confirmOrderPayment({
        orderId: txRecord.orderId,
        transactionRef: txRecord.reference,
        amount: amountFromPayload,
        rawPayload: rawBody,
        changedBy: "BACHS_WEBHOOK",
      });

      if (!result.alreadyProcessed) {
        await sendOrderConfirmationEmail({
          orderReference: txRecord.order.orderReference,
          customerName: txRecord.order.customerName,
          customerEmail: txRecord.order.customerEmail,
          totalAmount: txRecord.order.totalAmount,
          items: txRecord.order.items,
        });
      }

      return NextResponse.json({
        received: true,
        alreadyProcessed: result.alreadyProcessed,
      });
    }

    if (
      eventType === "collection.failed" ||
      eventType === "checkout.expired" ||
      eventType === "payment.failed"
    ) {
      await prisma.paymentTransaction.update({
        where: { id: txRecord.id },
        data: {
          status: eventType === "checkout.expired" ? "ABANDONED" : "FAILED",
          rawPayload: rawBody,
        },
      });
      await prisma.order.update({
        where: { id: txRecord.orderId },
        data: {
          paymentStatus: "FAILED",
          statusHistory: {
            create: {
              status: txRecord.order.status,
              note: `Payment ${eventType} (${txRecord.reference})`,
              changedBy: "BACHS_WEBHOOK",
            },
          },
        },
      });
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true, ignored: true });
  } catch (error) {
    console.error("[POST /api/webhooks/bachs]", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
