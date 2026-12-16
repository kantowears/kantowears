import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment } from "@/lib/orders";
import { usdToNgn } from "@/lib/currency";
import {
  sendAdminPaymentNotificationEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";
import { PaymentGateway, verifyWithPaymentGateway } from "@/lib/payments";
import { mapPaystackResponseToStatus } from "@/lib/payment-monitoring";
import { recordPaymentAttemptOutcome } from "@/lib/payment-service";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderReference?: string;
      paymentReference?: string;
      gateway?: PaymentGateway;
      transactionId?: string;
    };

    const orderReference = body.orderReference?.trim();
    const paymentReference = body.paymentReference?.trim();

    if (!paymentReference) {
      return NextResponse.json(
        { error: "Payment reference is required." },
        { status: 400 }
      );
    }

    // Look up payment transaction by unique reference (and optional orderReference)
    const paymentTx = await prisma.paymentTransaction.findUnique({
      where: { reference: paymentReference },
      include: {
        order: {
          include: {
            items: true,
          },
        },
      },
    });

    if (!paymentTx) {
      return NextResponse.json(
        { error: "Payment transaction reference not found." },
        { status: 404 }
      );
    }

    const order = paymentTx.order;
    if (!order) {
      return NextResponse.json(
        { error: "Associated order not found for this payment." },
        { status: 404 }
      );
    }
    if (orderReference && order.orderReference !== orderReference) {
      return NextResponse.json(
        { error: "Payment transaction does not belong to this order." },
        { status: 400 }
      );
    }

    if (
      order.paymentStatus === "PAID" &&
      (order.stockDeducted || order.status === "STOCK_CONFLICT")
    ) {
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        stockConflict: order.status === "STOCK_CONFLICT",
        confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
          order.orderReference
        )}`,
      });
    }

    const gateway = (
      body.gateway ||
      paymentTx.provider ||
      "PAYSTACK"
    ) as PaymentGateway;

    const verification = await verifyWithPaymentGateway({
      gateway,
      reference: paymentReference,
      expectedAmount: order.totalAmount,
      expectedOrderReference: order.orderReference,
      transactionId: body.transactionId,
    });

    if (!verification.verified) {
      if (verification.gatewayStatus === "pending") {
        await recordPaymentAttemptOutcome({
          transactionId: paymentTx.id,
          status: "PROCESSING",
          gatewayStatus: "pending",
          paymentMethod: verification.paymentMethod,
          rawPayload: verification.rawPayload,
          changedBy: `${gateway}_VERIFY`,
          note: verification.reason || "Payment is still processing at gateway.",
        });
        return NextResponse.json(
          {
            verified: false,
            status: "processing",
            error: verification.reason || "Payment is still pending confirmation.",
          },
          { status: 202 }
        );
      }

      const nextTxStatus =
        verification.canonicalStatus ??
        (verification.gatewayStatus === "abandoned"
          ? "ABANDONED"
          : mapPaystackResponseToStatus({
              gatewayStatus: verification.gatewayStatus,
              gatewayResponse: verification.reason,
            }).status);

      await recordPaymentAttemptOutcome({
        transactionId: paymentTx.id,
        status: nextTxStatus,
        gatewayStatus: verification.gatewayStatus,
        paymentMethod: verification.paymentMethod,
        failureReason: verification.failureReason || verification.reason,
        rawPayload: verification.rawPayload,
        changedBy: `${gateway}_VERIFY`,
        note: verification.reason || `Verification returned ${nextTxStatus}`,
      });

      return NextResponse.json(
        {
          verified: false,
          status: nextTxStatus,
          error: verification.reason || "Payment could not be verified.",
        },
        { status: 402 }
      );
    }

    const result = await confirmOrderPayment({
      orderId: order.id,
      transactionRef: paymentReference,
      amount: verification.amount,
      gatewayFee: verification.gatewayFee,
      paymentMethod: verification.paymentMethod,
      gatewayStatus: verification.gatewayStatus,
      completedAt: verification.completedAt,
      rawPayload: verification.rawPayload,
      changedBy: `${gateway}_VERIFY`,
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
        paymentReference,
        customerName: result.order.customerName,
        customerEmail: result.order.customerEmail,
        customerPhone: result.order.customerPhone,
        amountNgn: usdToNgn(result.order.totalAmount),
        stockConflict: result.stockConflict,
        conflictItems: "conflictItems" in result ? result.conflictItems : undefined,
      });
    }

    return NextResponse.json({
      verified: true,
      alreadyProcessed: result.alreadyProcessed,
      stockConflict: result.stockConflict,
      confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
        result.order.orderReference
      )}`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment verification failed";
    console.error("[POST /api/payments/verify]", error);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
