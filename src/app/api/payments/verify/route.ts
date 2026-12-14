import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyBachsPaymentWithApi } from "@/lib/bachs";
import { confirmOrderPayment } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function GET(request: NextRequest) {
  try {
    const orderRef = request.nextUrl.searchParams.get("order")?.trim();
    if (!orderRef) {
      return NextResponse.json(
        { error: "Missing order reference" },
        { status: 400 }
      );
    }

    let order = await prisma.order.findUnique({
      where: { orderReference: orderRef },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // If not yet paid, verify server-side with Bachs.io API (never trust redirect alone)
    const latestTx = order.payments[0];
    if (order.paymentStatus !== "PAID" && latestTx) {
      const verification = await verifyBachsPaymentWithApi(latestTx.reference);
      if (verification.verified) {
        const result = await confirmOrderPayment({
          orderId: order.id,
          transactionRef: latestTx.reference,
          amount: verification.amount ?? order.totalAmount,
          rawPayload: JSON.stringify(verification.raw ?? {}),
          changedBy: "BACHS_SERVER_VERIFY",
        });

        if (!result.alreadyProcessed) {
          await sendOrderConfirmationEmail({
            orderReference: order.orderReference,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            totalAmount: order.totalAmount,
            items: order.items,
          });
        }

        order = await prisma.order.findUnique({
          where: { orderReference: orderRef },
          include: {
            items: true,
            payments: { orderBy: { createdAt: "desc" } },
            statusHistory: { orderBy: { createdAt: "desc" } },
          },
        });
      }
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("[GET /api/payments/verify]", error);
    return NextResponse.json(
      { error: "Failed to verify payment status" },
      { status: 500 }
    );
  }
}
