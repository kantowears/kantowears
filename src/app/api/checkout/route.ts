import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderReference } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/email";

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
    const body = (await request.json()) as CheckoutRequestBody;

    const customerName = body.customerName?.trim();
    const customerEmail = body.customerEmail?.trim();
    const customerPhone = body.customerPhone?.trim();
    const busParkId = body.busParkId?.trim();
    const busParkConfirmed = Boolean(body.busParkConfirmed);
    const deliveryNotes = body.deliveryNotes?.trim() || null;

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

    const order = await prisma.$transaction(async (tx) => {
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
          throw new Error("VALIDATION:Invalid cart item quantity or size.");
        }

        const product = await tx.product.findFirst({
          where: { id: reqItem.productId, isPublished: true },
          include: { variations: true },
        });

        if (!product) {
          throw new Error(
            "VALIDATION:One or more items in your bag are no longer available."
          );
        }

        const variation = product.variations.find(
          (v) => v.size.toUpperCase() === reqItem.size.toUpperCase()
        );

        if (!variation || variation.stock < qty) {
          const available = variation?.stock ?? 0;
          throw new Error(
            `STOCK:Insufficient stock for ${product.name} (Size ${reqItem.size}). Only ${available} left.`
          );
        }

        await tx.productVariation.update({
          where: { id: variation.id },
          data: { stock: { decrement: qty } },
        });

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

      const transportCharge = Number(busPark.transportCharge.toFixed(2));
      const totalAmount = Number((subtotal + transportCharge).toFixed(2));
      const orderReference = generateOrderReference();

      return tx.order.create({
        data: {
          orderReference,
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress: "",
          state: busPark.state,
          city: busPark.city,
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
          paymentStatus: "PENDING",
          stockDeducted: true,
          items: {
            create: verifiedItems,
          },
          statusHistory: {
            create: {
              status: "PENDING",
              note: `Order placed for pickup at ${busPark.name} (${busPark.city}, ${busPark.state})`,
              changedBy: "SYSTEM",
            },
          },
        },
        include: { items: true },
      });
    });

    await sendOrderConfirmationEmail({
      orderReference: order.orderReference,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      totalAmount: order.totalAmount,
      busParkName: order.busParkName,
      busParkAddress: order.busParkAddress,
      busParkInstructions: order.busParkInstructions,
      items: order.items,
    });

    return NextResponse.json({
      orderReference: order.orderReference,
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
      { error: "Unable to place order. Please try again." },
      { status: 500 }
    );
  }
}
