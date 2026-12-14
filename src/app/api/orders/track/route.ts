import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderReference?: string;
      verification?: string;
    };

    const orderReference = body.orderReference?.trim().toUpperCase();
    const verification = body.verification?.trim().toLowerCase();

    if (!orderReference || !verification) {
      return NextResponse.json(
        {
          error:
            "Please provide both your Order Reference and email address or phone number.",
        },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderReference },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "No order found with that reference." },
        { status: 404 }
      );
    }

    const emailMatch = order.customerEmail.toLowerCase() === verification;
    const phoneDigits = order.customerPhone.replace(/\D/g, "");
    const inputDigits = verification.replace(/\D/g, "");
    const phoneMatch =
      inputDigits.length >= 6 && phoneDigits.endsWith(inputDigits.slice(-6));

    if (!emailMatch && !phoneMatch) {
      return NextResponse.json(
        { error: "Verification details do not match this order." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      order: {
        orderReference: order.orderReference,
        customerName: order.customerName,
        deliveryAddress: order.deliveryAddress,
        city: order.city,
        state: order.state,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        items: order.items,
        statusHistory: order.statusHistory,
      },
    });
  } catch (error) {
    console.error("[POST /api/orders/track]", error);
    return NextResponse.json(
      { error: "Failed to track order" },
      { status: 500 }
    );
  }
}
