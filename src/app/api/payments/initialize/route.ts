import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usdToNgn } from "@/lib/currency";
import {
  generatePaymentReference,
  initializePaystackTransaction,
} from "@/lib/payments";
import {
  buildInitialPaymentData,
  recordPaymentAttemptOutcome,
} from "@/lib/payment-service";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderReference?: string;
    };

    const orderReference = body.orderReference?.trim();
    if (!orderReference) {
      return NextResponse.json(
        { error: "Order reference is required to initialize payment." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderReference },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json(
        {
          error: "This order has already been paid.",
          alreadyPaid: true,
          confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
            order.orderReference
          )}`,
        },
        { status: 409 }
      );
    }

    if (order.status === "CANCELLED" || order.status === "REFUNDED") {
      return NextResponse.json(
        { error: `Cannot pay for an order with status ${order.status}.` },
        { status: 400 }
      );
    }

    // Re-verify stock availability before creating a new payment attempt
    for (const item of order.items) {
      if (!item.variationId) continue;
      const variation = await prisma.productVariation.findUnique({
        where: { id: item.variationId },
        select: { stock: true },
      });
      if (!variation || variation.stock < item.quantity) {
        const available = variation?.stock ?? 0;
        return NextResponse.json(
          {
            error: `Insufficient stock for ${item.productName} (Size ${item.size}). Only ${available} left.`,
          },
          { status: 409 }
        );
      }
    }

    const paymentReference = generatePaymentReference(order.orderReference);
    const createdTx = await prisma.paymentTransaction.create({
      data: buildInitialPaymentData({
        orderId: order.id,
        orderReference: order.orderReference,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        provider: "PAYSTACK",
        reference: paymentReference,
        amount: order.totalAmount,
        currency: "NGN",
        note: `Retry payment attempt initialized (PAYSTACK: ${paymentReference})`,
        changedBy: "CHECKOUT_RETRY",
      }),
    });

    const origin =
      request.nextUrl.origin ||
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      "http://localhost:3000";
    const callbackUrl = `${origin}/checkout/payment?order=${encodeURIComponent(
      order.orderReference
    )}&ref=${encodeURIComponent(paymentReference)}&gateway=PAYSTACK`;

    try {
      const initResult = await initializePaystackTransaction({
        email: order.customerEmail,
        amountUsd: order.totalAmount,
        reference: paymentReference,
        callbackUrl,
        metadata: {
          orderId: order.id,
          orderReference: order.orderReference,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          busParkName: order.busParkName,
          itemsCount: order.items.length,
          retry: true,
        },
      });

      await prisma.paymentTransaction.update({
        where: { reference: paymentReference },
        data: { checkoutUrl: initResult.authorizationUrl },
      });

      return NextResponse.json({
        orderReference: order.orderReference,
        paymentReference,
        authorizationUrl: initResult.authorizationUrl,
        paymentUrl: initResult.authorizationUrl,
        amountNgn: usdToNgn(order.totalAmount),
        amountKobo: initResult.amountKobo,
        currency: "NGN",
      });
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Paystack initialization failed";
      await recordPaymentAttemptOutcome({
        transactionId: createdTx.id,
        status: "FAILED",
        gatewayStatus: "init_failed",
        failureReason: errMsg,
        rawPayload: JSON.stringify({ error: errMsg }),
        changedBy: "PAYSTACK_INIT",
        note: `Paystack initialization failed: ${errMsg}`,
      });
      return NextResponse.json(
        { error: "Unable to initialize Paystack payment. Please try again." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("[POST /api/payments/initialize]", error);
    return NextResponse.json(
      { error: "Failed to initialize payment." },
      { status: 500 }
    );
  }
}
