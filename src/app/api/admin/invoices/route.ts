import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { generateInvoiceNumber } from "@/lib/invoices";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_invoices" });
  if (error) return error;

  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ invoices });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ permission: "manage_invoices" });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      orderId?: string;
      isAttachedToOrder?: boolean;
      notes?: string;
    };

    const orderId = body.orderId?.trim();
    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required to generate an invoice." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Generate unique invoice number with retry guard
    let invoiceNumber = generateInvoiceNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.invoice.findUnique({
        where: { invoiceNumber },
        select: { id: true },
      });
      if (!exists) break;
      invoiceNumber = generateInvoiceNumber();
    }

    const itemsSnapshot = order.items.map((item) => ({
      productName: item.productName,
      size: item.size,
      colorway: item.colorway,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    }));

    const busParkName =
      order.busParkName ||
      (order.city && order.state ? `${order.city}, ${order.state}` : "Selected Bus Park");
    const busParkAddress =
      order.busParkAddress ||
      order.deliveryAddress ||
      `${order.city}, ${order.state}`;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        orderId: order.id,
        orderReference: order.orderReference,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        busParkName,
        busParkAddress,
        itemsJson: JSON.stringify(itemsSnapshot),
        subtotal: order.subtotal,
        transportCharge: order.transportCharge || order.deliveryFee,
        totalAmount: order.totalAmount,
        paymentStatus: order.paymentStatus,
        isAttachedToOrder: body.isAttachedToOrder ?? true,
        generatedBy: admin.email,
        notes: body.notes?.trim() || null,
      },
    });

    await logAdminActivity({
      admin,
      action: "INVOICE_GENERATED",
      entityType: "INVOICE",
      entityId: invoice.id,
      details: `Generated invoice ${invoice.invoiceNumber} for order ${order.orderReference}`,
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/invoices]", err);
    return NextResponse.json(
      { error: "Failed to generate invoice" },
      { status: 500 }
    );
  }
}
