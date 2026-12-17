import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderReference } from "@/lib/orders";
import {
  generatePaymentReference,
  initializePaystackTransaction,
  PaymentGateway,
} from "@/lib/payments";
import { computePaymentExpiry } from "@/lib/payment-monitoring";

interface CheckoutItemInput {
  productId: string;
  size: string;
  quantity: number;
}

interface CheckoutRequestBody {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  busParkId: string;
  busParkConfirmed?: boolean;
  deliveryNotes?: string;
  gateway?: PaymentGateway;
  country?: string;
  items: CheckoutItemInput[];
}

export async function GET(request: NextRequest) {
  try {
    const orderRef = request.nextUrl.searchParams.get("order")?.trim();
    if (!orderRef) {
      return NextResponse.json(
        { error: "Missing order reference" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderReference: orderRef },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
        invoices: {
          where: { isAttachedToOrder: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("[GET /api/checkout]", error);
    return NextResponse.json(
      { error: "Failed to load order summary" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: CheckoutRequestBody;
    try {
      body = (await request.json()) as CheckoutRequestBody;
    } catch {
      return NextResponse.json(
        { error: "Invalid checkout request payload." },
        { status: 400 }
      );
    }

    const customerName = body.customerName?.trim();
    const customerEmail = body.customerEmail?.trim();
    const customerPhone = body.customerPhone?.trim();
    const busParkId = body.busParkId?.trim();
    const busParkConfirmed = Boolean(body.busParkConfirmed);
    const deliveryNotes = body.deliveryNotes?.trim() || null;
    const gateway: PaymentGateway =
      body.gateway === "FLUTTERWAVE" ? "FLUTTERWAVE" : "PAYSTACK";
    const country = body.country?.trim().toUpperCase() || "NG";

    if (!customerName || !customerEmail || !customerPhone) {
      return NextResponse.json(
        { error: "Please provide your full name, phone number, and email address." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!busParkId) {
      return NextResponse.json(
        { error: "Please select an approved bus park for order pickup." },
        { status: 400 }
      );
    }

    if (!busParkConfirmed) {
      return NextResponse.json(
        { error: "Please confirm your selected pickup bus park before placing the order." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    const busPark = await prisma.busPark.findUnique({
      where: { id: busParkId },
    });

    if (!busPark || !busPark.isActive || !busPark.isApproved) {
      return NextResponse.json(
        { error: "Selected bus park is not available. Please choose another active pickup location." },
        { status: 400 }
      );
    }

    const requestedItems = body.items.map((reqItem) => ({
      productId: typeof reqItem.productId === "string" ? reqItem.productId.trim() : "",
      size: typeof reqItem.size === "string" ? reqItem.size.trim() : "",
      quantity: Math.floor(Number(reqItem.quantity)),
    }));

    for (const item of requestedItems) {
      if (!item.productId || !item.size || !Number.isFinite(item.quantity) || item.quantity <= 0) {
        return NextResponse.json(
          { error: "Invalid cart item quantity or size." },
          { status: 400 }
        );
      }
    }

    const uniqueProductIds = Array.from(
      new Set(requestedItems.map((item) => item.productId))
    );

    const products = await prisma.product.findMany({
      where: { id: { in: uniqueProductIds }, isPublished: true },
      include: { variations: true },
    });
    const productById = new Map(products.map((p) => [p.id, p]));

    const verifiedItems: Array<{
      productId: string;
      variationId: string;
      productName: string;
      productSlug: string;
      sku: string;
      size: string;
      colorway: string;
      unitPrice: number;
      unitCost: number;
      quantity: number;
      lineTotal: number;
      lineCost: number;
      grossProfit: number;
    }> = [];

    let subtotal = 0;

    for (const reqItem of requestedItems) {
      const product = productById.get(reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more items in your bag are no longer available." },
          { status: 400 }
        );
      }

      const variation = product.variations.find(
        (v) => v.size.toUpperCase() === reqItem.size.toUpperCase()
      );

      // Validate stock availability without deducting until backend payment verification succeeds
      if (!variation || variation.stock < reqItem.quantity) {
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
      const unitCost = Number(
        (variation.productionCost ?? product.productionCost ?? 0).toFixed(2)
      );
      const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
      const lineCost = Number((unitCost * reqItem.quantity).toFixed(2));
      const grossProfit = Number((lineTotal - lineCost).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      verifiedItems.push({
        productId: product.id,
        variationId: variation.id,
        productName: product.name,
        productSlug: product.slug,
        sku: variation.sku,
        size: variation.size,
        colorway: variation.color !== "Default" ? variation.color : product.colorway,
        unitPrice,
        unitCost,
        quantity: reqItem.quantity,
        lineTotal,
        lineCost,
        grossProfit,
      });
    }

    const transportCharge = Number((busPark.transportCharge ?? 0).toFixed(2));
    const totalAmount = Number((subtotal + transportCharge).toFixed(2));
    const orderReference = generateOrderReference();
    const paymentRef = generatePaymentReference(orderReference);
    const initiatedAt = new Date();
    const expiresAt = computePaymentExpiry(initiatedAt);

    const order = await prisma.order.create({
      data: {
        orderReference,
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress: "",
        state: busPark.state,
        city: busPark.city,
        country,
        deliveryNotes,
        busParkId: busPark.id,
        busParkName: busPark.name,
        busParkAddress: busPark.address,
        busParkState: busPark.state,
        busParkCity: busPark.city,
        busParkContact: busPark.contactInfo,
        busParkInstructions: busPark.pickupInstructions,
        transportCharge,
        subtotal,
        deliveryFee: transportCharge,
        totalAmount,
        status: "PENDING",
        paymentStatus: "UNPAID",
        stockDeducted: false,
        items: {
          create: verifiedItems,
        },
        payments: {
          create: {
            orderReference,
            customerName,
            customerEmail,
            customerPhone,
            provider: gateway,
            reference: paymentRef,
            amount: totalAmount,
            currency: "NGN",
            status: "PENDING",
            initiatedAt,
            expiresAt,
            statusHistory: {
              create: {
                status: "PENDING",
                note: `Checkout initiated (${gateway}: ${paymentRef})`,
                changedBy: "CHECKOUT",
              },
            },
          },
        },
        statusHistory: {
          create: {
            status: "PENDING",
            note: `Order created awaiting payment verification (${gateway}: ${paymentRef})`,
            changedBy: "SYSTEM",
          },
        },
      },
      include: { items: true },
    });

    if (gateway === "PAYSTACK") {
      const rawOrigin =
        (request.nextUrl.origin && request.nextUrl.origin !== "null"
          ? request.nextUrl.origin
          : "") ||
        process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
        "http://localhost:3000";
      const origin = rawOrigin.replace(/\/+$/, "");
      const callbackUrl = `${origin}/checkout/payment?order=${encodeURIComponent(
        order.orderReference
      )}&ref=${encodeURIComponent(paymentRef)}&gateway=PAYSTACK`;

      try {
        const initResult = await initializePaystackTransaction({
          email: order.customerEmail,
          amountNgn: order.totalAmount,
          reference: paymentRef,
          callbackUrl,
          metadata: {
            orderId: order.id,
            orderReference: order.orderReference,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            busParkName: order.busParkName,
            itemsCount: order.items.length,
          },
        });

        try {
          await prisma.paymentTransaction.update({
            where: { reference: paymentRef },
            data: { checkoutUrl: initResult.authorizationUrl },
          });
        } catch (updateErr) {
          console.warn(
            "[POST /api/checkout] Failed to persist Paystack checkoutUrl:",
            updateErr
          );
        }

        return NextResponse.json({
          orderReference: order.orderReference,
          paymentReference: paymentRef,
          authorizationUrl: initResult.authorizationUrl,
          paymentUrl: initResult.authorizationUrl,
          confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
            order.orderReference
          )}`,
          totalAmount: order.totalAmount,
          amountNgn: Math.round(order.totalAmount),
          amountKobo: initResult.amountKobo,
          currency: "NGN",
        });
      } catch (paystackErr) {
        console.error("[POST /api/checkout] Paystack initialization failed:", paystackErr);
        const errMsg =
          paystackErr instanceof Error
            ? paystackErr.message
            : "Paystack initialization failed";
        try {
          await prisma.paymentTransaction.update({
            where: { reference: paymentRef },
            data: {
              status: "FAILED",
              failureReason: errMsg,
              rawPayload: JSON.stringify({ error: errMsg }),
            },
          });
        } catch (updateErr) {
          console.error(
            "[POST /api/checkout] Failed to mark payment transaction FAILED:",
            updateErr
          );
        }
        return NextResponse.json(
          {
            error: "Unable to connect to Paystack checkout. Please try again.",
            orderReference: order.orderReference,
          },
          { status: 502 }
        );
      }
    }

    const paymentUrl = `/checkout/payment?order=${encodeURIComponent(
      order.orderReference
    )}&ref=${encodeURIComponent(paymentRef)}&gateway=${encodeURIComponent(gateway)}`;

    return NextResponse.json({
      orderReference: order.orderReference,
      paymentReference: paymentRef,
      paymentUrl,
      confirmationUrl: `/order-confirmation?order=${encodeURIComponent(
        order.orderReference
      )}`,
      totalAmount: order.totalAmount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("STOCK:")) {
      return NextResponse.json(
        { error: message.replace("STOCK:", "") },
        { status: 409 }
      );
    }
    if (message.startsWith("VALIDATION:")) {
      return NextResponse.json(
        { error: message.replace("VALIDATION:", "") },
        { status: 400 }
      );
    }
    console.error("[POST /api/checkout]", error);
    return NextResponse.json(
      { error: "Unable to initiate order. Please try again." },
      { status: 500 }
    );
  }
}
