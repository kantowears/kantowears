import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment } from "@/lib/orders";
import { estimateGatewayFee, verifyPaystackSignature } from "@/lib/payments";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        amount?: number;
        fees?: number;
      };
    };

    if (event.event === "charge.success" && event.data?.reference) {
      const ref = event.data.reference;
      const paymentTx = await prisma.paymentTransaction.findUnique({
        where: { reference: ref },
        include: { order: true },
      });

      if (paymentTx) {
        const amountMajor = paymentTx.order.totalAmount;
        const feeMajor =
          event.data.fees !== undefined
            ? Number((event.data.fees / 100).toFixed(2))
            : estimateGatewayFee(amountMajor, "PAYSTACK");

        const result = await confirmOrderPayment({
          orderId: paymentTx.orderId,
          transactionRef: ref,
          amount: amountMajor,
          gatewayFee: feeMajor,
          rawPayload: rawBody,
          changedBy: "PAYSTACK_WEBHOOK",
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
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[POST /api/webhooks/paystack]", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
