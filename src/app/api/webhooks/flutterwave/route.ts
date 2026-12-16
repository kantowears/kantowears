import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment } from "@/lib/orders";
import { estimateGatewayFee, verifyFlutterwaveSignature } from "@/lib/payments";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const verifHash = request.headers.get("verif-hash");

  if (!verifyFlutterwaveSignature(verifHash)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        tx_ref?: string;
        status?: string;
        app_fee?: number;
      };
    };

    if (
      payload.event === "charge.completed" &&
      payload.data?.status === "successful" &&
      payload.data.tx_ref
    ) {
      const ref = payload.data.tx_ref;
      const paymentTx = await prisma.paymentTransaction.findUnique({
        where: { reference: ref },
        include: { order: true },
      });

      if (paymentTx && paymentTx.orderId && paymentTx.order) {
        const amountMajor = paymentTx.order.totalAmount;
        const feeMajor =
          payload.data.app_fee !== undefined
            ? Number(payload.data.app_fee)
            : estimateGatewayFee(amountMajor, "FLUTTERWAVE");

        const result = await confirmOrderPayment({
          orderId: paymentTx.orderId,
          transactionRef: ref,
          amount: amountMajor,
          gatewayFee: feeMajor,
          rawPayload: rawBody,
          changedBy: "FLUTTERWAVE_WEBHOOK",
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
    console.error("[POST /api/webhooks/flutterwave]", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
