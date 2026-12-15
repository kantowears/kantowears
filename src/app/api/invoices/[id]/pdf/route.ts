import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { buildInvoicePdfBuffer, parseInvoiceItems } from "@/lib/invoices";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const orderRefParam = request.nextUrl.searchParams.get("order")?.trim();

  const invoice = await prisma.invoice.findUnique({
    where: { id },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  // Authorize either authenticated admin/staff with invoice/order permission OR customer with matching order reference & attached invoice
  const admin = await getAdminSession();
  const isAuthorizedAdmin =
    admin !== null &&
    (hasPermission(admin, "manage_invoices") ||
      hasPermission(admin, "manage_orders"));

  const isAuthorizedCustomer =
    invoice.isAttachedToOrder &&
    Boolean(orderRefParam) &&
    orderRefParam!.toUpperCase() === invoice.orderReference.toUpperCase();

  if (!isAuthorizedAdmin && !isAuthorizedCustomer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pdfBuffer = buildInvoicePdfBuffer({
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.invoiceDate,
    orderReference: invoice.orderReference,
    customerName: invoice.customerName,
    customerPhone: invoice.customerPhone,
    customerEmail: invoice.customerEmail,
    busParkName: invoice.busParkName,
    busParkAddress: invoice.busParkAddress,
    items: parseInvoiceItems(invoice.itemsJson),
    subtotal: invoice.subtotal,
    transportCharge: invoice.transportCharge,
    totalAmount: invoice.totalAmount,
    paymentStatus: invoice.paymentStatus,
    notes: invoice.notes,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
