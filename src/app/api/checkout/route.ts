import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBachsCheckoutSession } from "@/lib/bachs";
import { calculateDeliveryFee, generateOrderReference } from "@/lib/orders";
import { getStoreConfig } from "@/lib/store-data";

interface CheckoutItemInput {
  productId: string;
  size: string;
  quantity: number;
}

interface CheckoutRequestBody {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  state: string;
  city: string;
  deliveryNotes?: string;
  items: CheckoutItemInput[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;

    const customerName = body.customerName?.trim();
    const customerEmail = body.customerEmail?.trim();
    const customerPhone = body.customerPhone?.trim();
    const deliveryAddress = body.deliveryAddress?.trim();
    const state = body.state?.trim();
    const city = body.city?.trim();
    const deliveryNotes = body.deliveryNotes?.trim() || null;

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !deliveryAddress ||
      !state ||
      !city
    ) {
      return NextResponse.json(
        { error: "Please complete all required shipping fields." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    const storeConfig = await getStoreConfig();

    // Validate products, prices, and variation stock server-side
    const verifiedItems: Array<{
      productId: string;
      variationId: string;
      productName: string;
      productSlug: string;
      sku: string;
      size: string;
      colorway: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    let subtotal = 0;

    for (const reqItem of body.items) {
      const qty = Math.floor(Number(reqItem.quantity));
      if (!reqItem.productId || !reqItem.size || qty <= 0) {
        return NextResponse.json(
          { error: "Invalid cart item quantity or size." },
          { status: 400 }
        );
      }

      const product = await prisma.product.findFirst({
        where: { id: reqItem.productId, isPublished: true },
        include: { variations: true },
      });

      if (!product) {
        return NextResponse.json(
          { error: "One or more items in your bag are no longer available." },
          { status: 400 }
        );
      }

      const variation = product.variations.find(
        (v) => v.size.toUpperCase() === reqItem.size.toUpperCase()
      );

      if (!variation || variation.stock < qty) {
        const available = variation?.stock ?? 0;
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name} (Size ${reqItem.size}). Only ${available} left.`,
          },
          { status: 409 }
        );
      }

      const unitPrice =
        product.discountPrice !== null && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;
      const lineTotal = Number((unitPrice * qty).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      verifiedItems.push({
        productId: product.id,
        variationId: variation.id,
        productName: product.name,
        productSlug: product.slug,
        sku: variation.sku,
        size: variation.size,
        colorway: product.colorway,
        unitPrice,
        quantity: qty,
        lineTotal,
      });
    }

    const deliveryFee = calculateDeliveryFee(subtotal, state, storeConfig);
    const totalAmount = Number((subtotal + deliveryFee).toFixed(2));
    const orderReference = generateOrderReference();

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const order = await prisma.order.create({
      data: {
        orderReference,
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        state,
        city,
        deliveryNotes,
        subtotal,
        deliveryFee,
        totalAmount,
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        items: {
          create: verifiedItems,
        },
        statusHistory: {
          create: {
            status: "PENDING_PAYMENT",
            note: "Guest checkout initiated",
            changedBy: "SYSTEM",
          },
        },
      },
    });

    const session = await createBachsCheckoutSession({
      orderReference: order.orderReference,
      amount: totalAmount,
      currency: storeConfig.currency,
      customerEmail,
      customerName,
      successUrl: `${origin}/order-confirmation?order=${encodeURIComponent(
        order.orderReference
      )}`,
      cancelUrl: `${origin}/checkout?cancelled=1&order=${encodeURIComponent(
        order.orderReference
      )}`,
      items: verifiedItems.map((i) => ({
        name: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        size: i.size,
      })),
    });

    await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        provider: "BACHS",
        reference: session.reference,
        checkoutUrl: session.checkoutUrl,
        amount: totalAmount,
        currency: storeConfig.currency,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      orderReference: order.orderReference,
      transactionRef: session.reference,
      checkoutUrl: session.checkoutUrl,
      mode: session.mode,
      totalAmount,
    });
  } catch (error) {
    console.error("[POST /api/checkout]", error);
    return NextResponse.json(
      { error: "Unable to process checkout. Please try again." },
      { status: 500 }
    );
  }
}
