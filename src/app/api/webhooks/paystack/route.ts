import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment } from "@/lib/orders";
import { ngnToUsd, usdToNgn } from "@/lib/currency";
import {
  estimateGatewayFee,
  toPaystackKobo,
  verifyPaystackSignature,
  verifyPaystackWebhookTimestamp,
} from "@/lib/payments";
import {
  sendAdminPaymentNotificationEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";
import { mapPaystackResponseToStatus } from "@/lib/payment-monitoring";
import {
  recordPaymentAttemptOutcome,
  recordPaymentRefund,
} from "@/lib/payment-service";

const SUPPORTED_EVENTS = new Set([
  "charge.success",
  "charge.failed",
  "refund.processed",
  "refund.failed",
]);

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature =
    request.headers.get("paystack-signature") ||
    request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const timestampHeader =
    request.headers.get("paystack-timestamp") ||
    request.headers.get("x-paystack-timestamp");
  if (!verifyPaystackWebhookTimestamp(timestampHeader)) {
    return NextResponse.json(
      { error: "Expired webhook timestamp" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        transaction_reference?: string;
        status?: string;
        gateway_response?: string;
        message?: string;
        channel?: string;
        paid_at?: string;
        amount?: number;
        fees?: number;
        currency?: string;
      };
    };

    if (!event.event || !SUPPORTED_EVENTS.has(event.event)) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (event.event === "charge.success" && event.data?.reference) {
      const ref = event.data.reference;
      const paymentTx = await prisma.paymentTransaction.findUnique({
        where: { reference: ref },
        include: { order: true },
      });

      if (!paymentTx || !paymentTx.orderId || !paymentTx.order) {
        return NextResponse.json({ received: true, unknownReference: true });
      }

      // Idempotency: skip if already paid and processed
      if (
        paymentTx.order.paymentStatus === "PAID" &&
        (paymentTx.order.stockDeducted ||
          paymentTx.order.status === "STOCK_CONFLICT")
      ) {
        return NextResponse.json({ received: true, alreadyProcessed: true });
      }

      const returnedStatus = (event.data.status || "success").toLowerCase();
      const returnedCurrency = (event.data.currency || "").toUpperCase();
      const returnedKobo = Number(event.data.amount ?? 0);
      const expectedKobo = toPaystackKobo(paymentTx.order.totalAmount);

      if (
        returnedStatus !== "success" ||
        returnedCurrency !== "NGN" ||
        returnedKobo !== expectedKobo
      ) {
        await recordPaymentAttemptOutcome({
          transactionId: paymentTx.id,
          status: "FAILED",
          gatewayStatus: returnedStatus || "mismatch",
          paymentMethod: event.data.channel,
          failureReason: `Webhook mismatch: status=${returnedStatus}, currency=${returnedCurrency}, kobo=${returnedKobo} (expected ${expectedKobo})`,
          rawPayload: rawBody,
          changedBy: "PAYSTACK_WEBHOOK",
        });
        return NextResponse.json({
          received: true,
          rejected: "Amount, currency, or status mismatch",
        });
      }

      const amountMajor = paymentTx.order.totalAmount;
      const feeMajor =
        event.data.fees !== undefined
          ? ngnToUsd(Number(event.data.fees) / 100)
          : estimateGatewayFee(amountMajor, "PAYSTACK");

      const result = await confirmOrderPayment({
        orderId: paymentTx.orderId,
        transactionRef: ref,
        amount: amountMajor,
        gatewayFee: feeMajor,
        paymentMethod: event.data.channel,
        gatewayStatus: "success",
        completedAt: event.data.paid_at,
        rawPayload: rawBody,
        changedBy: "PAYSTACK_WEBHOOK",
      });

      if (!result.alreadyProcessed) {
        if (!result.stockConflict) {
          await sendOrderConfirmationEmail({
            orderReference: result.order.orderReference,
            customerName: result.order.customerName,
            customerEmail: result.order.customerEmail,
            totalAmount: result.order.totalAmount,
            busParkName: result.order.busParkName,
            busParkAddress: result.order.busParkAddress,
            busParkInstructions: result.order.busParkInstructions,
            items: result.order.items,
          });
        }

        await sendAdminPaymentNotificationEmail({
          orderReference: result.order.orderReference,
          paymentReference: ref,
          customerName: result.order.customerName,
          customerEmail: result.order.customerEmail,
          customerPhone: result.order.customerPhone,
          amountNgn: usdToNgn(result.order.totalAmount),
          stockConflict: result.stockConflict,
          conflictItems:
            "conflictItems" in result ? result.conflictItems : undefined,
        });
      }

      return NextResponse.json({
        received: true,
        alreadyProcessed: result.alreadyProcessed,
      });
    }

    if (event.event === "charge.failed" && event.data?.reference) {
      const paymentTx = await prisma.paymentTransaction.findUnique({
        where: { reference: event.data.reference },
      });
      if (paymentTx) {
        const mapped = mapPaystackResponseToStatus({
          gatewayStatus: event.data.status || "failed",
          gatewayResponse: event.data.gateway_response,
          message: event.data.message,
        });
        await recordPaymentAttemptOutcome({
          transactionId: paymentTx.id,
          status: mapped.status,
          gatewayStatus: event.data.status || "failed",
          paymentMethod: event.data.channel,
          failureReason: mapped.failureReason,
          rawPayload: rawBody,
          changedBy: "PAYSTACK_WEBHOOK",
        });
      }
      return NextResponse.json({ received: true });
    }

    if (
      (event.event === "refund.processed" || event.event === "refund.failed") &&
      (event.data?.transaction_reference || event.data?.reference)
    ) {
      const ref = event.data.transaction_reference || event.data.reference;
      if (ref && event.event === "refund.processed") {
        const paymentTx = await prisma.paymentTransaction.findUnique({
          where: { reference: ref },
        });
        if (paymentTx && paymentTx.status !== "REFUNDED") {
          const refundUsd =
            event.data.amount !== undefined
              ? ngnToUsd(Number(event.data.amount) / 100)
              : Number(Math.max(0, paymentTx.amount - paymentTx.refundedAmount).toFixed(2));
          if (refundUsd > 0) {
            await recordPaymentRefund({
              transactionId: paymentTx.id,
              amount: Math.min(
                refundUsd,
                Number(Math.max(0, paymentTx.amount - paymentTx.refundedAmount).toFixed(2))
              ),
              reason: "Paystack refund processed via webhook",
              processedBy: "PAYSTACK_WEBHOOK",
              gatewayReference: ref,
            });
          }
        }
      }
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[POST /api/webhooks/paystack]", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
