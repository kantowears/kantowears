import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usdToNgn } from "@/lib/currency";
import {
  generatePaymentReference,
  initializePaystackTransaction,
  PaymentGateway,
} from "@/lib/payments";
import { buildInitialPaymentData } from "@/lib/payment-service";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderReference?: string;
      gateway?: PaymentGateway;
    };

    const orderReference = body.orderReference?.trim();
    if (!orderReference) {
      return NextResponse.json(
        { error: "Order reference is required to retry payment." },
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

    if (order.paymentStatus === "PAID" || order.status === "REFUNDED") {
      return NextResponse.json(
        { error: "This order has already been paid or refunded." },
        { status: 409 }
      );
    }

    const gateway: PaymentGateway =
      body.gateway === "FLUTTERWAVE" ? "FLUTTERWAVE" : "PAYSTACK";
    const paymentReference = generatePaymentReference(order.orderReference);

    await prisma.paymentTransaction.create({
      data: buildInitialPaymentData({
        orderId: order.id,
        orderReference: order.orderReference,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        provider: gateway,
        reference: paymentReference,
        amount: order.totalAmount,
        currency: gateway === "PAYSTACK" ? "NGN" : "USD",
        note: `Retry payment attempt initiated (${gateway}: ${paymentReference})`,
        changedBy: "CHECKOUT_RETRY",
      }),
    });

    if (gateway === "PAYSTACK" && process.env.PAYSTACK_SECRET_KEY?.trim()) {
      const origin =
        request.nextUrl.origin ||
        process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
        "http://localhost:3000";
      const callbackUrl = `${origin}/checkout/payment?order=${encodeURIComponent(
        order.orderReference
      )}&ref=${encodeURIComponent(paymentReference)}&gateway=PAYSTACK`;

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
        gateway,
        authorizationUrl: initResult.authorizationUrl,
        paymentUrl: initResult.authorizationUrl,
        amountNgn: usdToNgn(order.totalAmount),
        amountKobo: initResult.amountKobo,
        currency: "NGN",
      });
    }

    const paymentUrl = `/checkout/payment?order=${encodeURIComponent(
      order.orderReference
    )}&ref=${encodeURIComponent(paymentReference)}&gateway=${encodeURIComponent(
      gateway
    )}`;

    return NextResponse.json({
      orderReference: order.orderReference,
      paymentReference,
      gateway,
      paymentUrl,
      currency: gateway === "PAYSTACK" ? "NGN" : "USD",
    });
  } catch (error) {
    console.error("[POST /api/payments/retry]", error);
    return NextResponse.json(
      { error: "Unable to initiate payment retry. Please try again." },
      { status: 500 }
    );
  }
}
