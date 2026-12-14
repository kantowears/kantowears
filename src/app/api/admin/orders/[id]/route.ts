import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import {
  ORDER_STATUSES,
  OrderStatus,
  updateOrderStatusWithInventory,
} from "@/lib/orders";
import { logAdminActivity } from "@/lib/activity";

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
    };

    const newStatus = body.status?.toUpperCase() as OrderStatus;
    if (!ORDER_STATUSES.includes(newStatus)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatusWithInventory({
      orderId: id,
      newStatus,
      note: body.note?.trim(),
      changedBy: admin.email,
      restoreStock: Boolean(body.restoreStock),
    });

    await logAdminActivity({
      admin,
      action: "ORDER_STATUS_UPDATED",
      entityType: "ORDER",
      entityId: updated.id,
      details: `Order ${updated.orderReference} -> ${newStatus}${
        newStatus === "REFUNDED" && body.restoreStock ? " (stock restored)" : ""
      }`,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/orders/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 400 }
    );
  }
}
