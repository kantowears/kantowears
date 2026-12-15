import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi({ permission: "manage_invoices" });
  if (error) return error;

  const { id } = await context.params;
  const invoice = await prisma.invoice.findUnique({ where: { id } });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_invoices" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      isAttachedToOrder?: boolean;
      notes?: string | null;
    };

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        isAttachedToOrder:
          body.isAttachedToOrder !== undefined
            ? Boolean(body.isAttachedToOrder)
            : existing.isAttachedToOrder,
        notes: body.notes !== undefined ? body.notes?.trim() || null : existing.notes,
      },
    });

    await logAdminActivity({
      admin,
      action: "INVOICE_UPDATED",
      entityType: "INVOICE",
      entityId: invoice.id,
      details: `Updated invoice ${invoice.invoiceNumber} (attached=${invoice.isAttachedToOrder})`,
    });

    return NextResponse.json({ invoice });
  } catch (err) {
    console.error("[PATCH /api/admin/invoices/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update invoice" },
      { status: 500 }
    );
  }
}
