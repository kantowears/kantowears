import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

const VALID_ADJUSTMENT_TYPES = ["ADD", "REDUCE", "CORRECTION"] as const;
type AdjustmentType = (typeof VALID_ADJUSTMENT_TYPES)[number];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ variationId: string }> }
) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_inventory",
  });
  if (error) return error;

  const { variationId } = await context.params;
  try {
    const body = (await request.json()) as {
      stock?: number;
      quantity?: number;
      adjustmentType?: AdjustmentType;
      reason?: string;
      lowStockThreshold?: number;
    };

    const existing = await prisma.productVariation.findUnique({
      where: { id: variationId },
      include: { product: { select: { id: true, name: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Variation not found" },
        { status: 404 }
      );
    }

    const adjustmentType: AdjustmentType = VALID_ADJUSTMENT_TYPES.includes(
      body.adjustmentType as AdjustmentType
    )
      ? (body.adjustmentType as AdjustmentType)
      : "CORRECTION";

    let newStock = existing.stock;
    if (body.adjustmentType === "ADD" && body.quantity !== undefined) {
      const addQty = Math.max(0, Math.floor(Number(body.quantity)));
      newStock = existing.stock + addQty;
    } else if (body.adjustmentType === "REDUCE" && body.quantity !== undefined) {
      const reduceQty = Math.max(0, Math.floor(Number(body.quantity)));
      newStock = Math.max(0, existing.stock - reduceQty);
    } else if (body.stock !== undefined) {
      newStock = Math.max(0, Math.floor(Number(body.stock)));
    } else if (body.quantity !== undefined) {
      newStock = Math.max(0, Math.floor(Number(body.quantity)));
    }

    const reason =
      body.reason?.trim() ||
      (adjustmentType === "ADD"
        ? "Stock replenishment"
        : adjustmentType === "REDUCE"
        ? "Manual stock reduction"
        : "Inventory count correction");

    const delta = newStock - existing.stock;

    const variation = await prisma.$transaction(async (tx) => {
      const updated = await tx.productVariation.update({
        where: { id: variationId },
        data: {
          stock: newStock,
          lowStockThreshold:
            body.lowStockThreshold !== undefined
              ? Math.max(1, Math.floor(Number(body.lowStockThreshold)))
              : undefined,
        },
      });

      if (delta !== 0 || body.reason?.trim()) {
        await tx.inventoryAdjustment.create({
          data: {
            productId: existing.product.id,
            productName: existing.product.name,
            variationId: existing.id,
            variationLabel: `${existing.size} / ${existing.color} (${existing.sku})`,
            previousQuantity: existing.stock,
            newQuantity: newStock,
            delta,
            adjustmentType,
            reason,
            userId: admin.id,
            userEmail: admin.email,
            userName: admin.name,
          },
        });
      }

      return updated;
    });

    await logAdminActivity({
      admin,
      action: "STOCK_ADJUSTED",
      entityType: "INVENTORY",
      entityId: variation.id,
      details: `${existing.product.name} [${existing.size}/${existing.color}]: ${existing.stock} → ${newStock} (${adjustmentType}: ${reason})`,
    });

    revalidateStorefront();

    return NextResponse.json({ variation });
  } catch (err) {
    console.error("[PATCH /api/admin/inventory/[variationId]]", err);
    return NextResponse.json(
      { error: "Failed to update inventory" },
      { status: 400 }
    );
  }
}
