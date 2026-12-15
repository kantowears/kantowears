import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import {
  ORDER_STATUSES,
  OrderStatus,
  updateOrderStatusWithInventory,
} from "@/lib/orders";
import { logAdminActivity } from "@/lib/activity";
import {
  sendOrderConfirmationEmail,
  sendOrderDispatchedEmail,
  sendOrderReadyForPickupEmail,
} from "@/lib/email";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: string;
      note?: string;
      restoreStock?: boolean;
      dispatchDate?: string | null;
      transportCompany?: string | null;
      waybillReference?: string | null;
      collectionConfirmed?: boolean;
      collectionNote?: string | null;
    };

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const newStatus = (body.status?.toUpperCase() || existing.status) as OrderStatus;
    if (!ORDER_STATUSES.includes(newStatus)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const parsedDispatchDate =
      body.dispatchDate === undefined
        ? undefined
        : body.dispatchDate
        ? new Date(body.dispatchDate)
        : null;

    const updated = await updateOrderStatusWithInventory({
      orderId: id,
      newStatus,
      note: body.note?.trim(),
      changedBy: admin.email,
      restoreStock: Boolean(body.restoreStock),
      dispatchDate: parsedDispatchDate,
      transportCompany:
        body.transportCompany !== undefined
          ? body.transportCompany?.trim() || null
          : undefined,
      waybillReference:
        body.waybillReference !== undefined
          ? body.waybillReference?.trim() || null
          : undefined,
      collectionConfirmed: Boolean(body.collectionConfirmed),
      collectionNote: body.collectionNote?.trim() || null,
    });

    await logAdminActivity({
      admin,
      action: "ORDER_STATUS_UPDATED",
      entityType: "ORDER",
      entityId: updated.id,
      details: `Order ${updated.orderReference} -> ${newStatus}${
        newStatus === "REFUNDED" && body.restoreStock ? " (stock restored)" : ""
      }${updated.waybillReference ? ` [Waybill: ${updated.waybillReference}]` : ""}`,
    });

    // Send customer notifications on key fulfilment milestones
    if (existing.status !== newStatus) {
      if (newStatus === "PROCESSING") {
        await sendOrderConfirmationEmail({
          orderReference: updated.orderReference,
          customerName: updated.customerName,
          customerEmail: updated.customerEmail,
          totalAmount: updated.totalAmount,
          busParkName: updated.busParkName,
          busParkAddress: updated.busParkAddress,
          busParkInstructions: updated.busParkInstructions,
          items: updated.items,
        });
      } else if (newStatus === "DISPATCHED_TO_BUS_PARK") {
        await sendOrderDispatchedEmail({
          orderReference: updated.orderReference,
          customerName: updated.customerName,
          customerEmail: updated.customerEmail,
          busParkName: updated.busParkName,
          busParkAddress: updated.busParkAddress,
          busParkInstructions: updated.busParkInstructions,
          dispatchDate: updated.dispatchDate,
          transportCompany: updated.transportCompany,
          waybillReference: updated.waybillReference,
        });
      } else if (newStatus === "READY_FOR_PICKUP") {
        await sendOrderReadyForPickupEmail({
          orderReference: updated.orderReference,
          customerName: updated.customerName,
          customerEmail: updated.customerEmail,
          busParkName: updated.busParkName,
          busParkAddress: updated.busParkAddress,
          busParkContact: updated.busParkContact,
          busParkInstructions: updated.busParkInstructions,
          waybillReference: updated.waybillReference,
        });
      }
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update order status";
    console.error("[PATCH /api/admin/orders/[id]]", err);
    return NextResponse.json(
      { error: message },
      { status: 400 }
    );
  }
}
