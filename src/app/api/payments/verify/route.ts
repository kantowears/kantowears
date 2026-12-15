import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { PaymentGateway, verifyWithPaymentGateway } from "@/lib/payments";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderReference?: string;
      paymentReference?: string;
      gateway?: PaymentGateway;
      transactionId?: string;
      sandboxOutcome?: "success" | "failed";
    };

    const orderReference = body.orderReference?.trim();
    const paymentReference = body.paymentReference?.trim();

    if (!orderReference || !paymentReference) {
      return NextResponse.json(
        { error: "Order reference and payment reference are required." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderReference },
      include: {
        payments: true,
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const paymentTx = order.payments.find(
      (p) => p.reference === paymentReference
    );
    if (!paymentTx) {
      return NextResponse.json(
        { error: "Payment transaction reference not found for this order." },
        { status: 404 }
      );
    }

    if (order.paymentStatus === "PAID" && order.stockDeducted) {
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
          order.orderReference
        )}`,
      });
    }

    const gateway = (body.gateway || paymentTx.provider || "PAYSTACK") as PaymentGateway;
    const verification = await verifyWithPaymentGateway({
      gateway,
      reference: paymentReference,
      expectedAmount: order.totalAmount,
      transactionId: body.transactionId,
      sandboxOutcome: body.sandboxOutcome,
    });

    if (!verification.verified) {
      await prisma.paymentTransaction.update({
        where: { id: paymentTx.id },
        data: {
          status: "FAILED",
          rawPayload: verification.rawPayload,
        },
      });

      return NextResponse.json(
        {
          verified: false,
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
      rawPayload: verification.rawPayload,
      changedBy: `${gateway}_VERIFY`,
    });

    if (!result.alreadyProcessed) {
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

    return NextResponse.json({
      verified: true,
      alreadyProcessed: result.alreadyProcessed,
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
