import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import {
  ORDER_STATUSES,
  OrderStatus,
  updateOrderStatusWithInventory,
} from "@/lib/orders";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: string;
      note?: string;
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
