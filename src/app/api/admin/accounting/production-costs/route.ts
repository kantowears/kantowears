import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  const records = await prisma.productionCostRecord.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ records });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      productId?: string;
      variationId?: string;
      batchCode?: string;
      quantityProduced?: number;
      materialCost?: number;
      sewingCost?: number;
      buttonsCost?: number;
      labelsCost?: number;
      packagingCost?: number;
      otherCost?: number;
      applyToProductCost?: boolean;
      notes?: string;
    };

    const quantityProduced = Math.floor(Number(body.quantityProduced ?? 0));
    if (quantityProduced <= 0) {
      return NextResponse.json(
        { error: "Quantity produced must be greater than zero." },
        { status: 400 }
      );
    }

    const materialCost = Math.max(0, Number(body.materialCost ?? 0));
    const sewingCost = Math.max(0, Number(body.sewingCost ?? 0));
    const buttonsCost = Math.max(0, Number(body.buttonsCost ?? 0));
    const labelsCost = Math.max(0, Number(body.labelsCost ?? 0));
    const packagingCost = Math.max(0, Number(body.packagingCost ?? 0));
    const otherCost = Math.max(0, Number(body.otherCost ?? 0));

    const totalBatchCost = Number(
      (
        materialCost +
        sewingCost +
        buttonsCost +
        labelsCost +
        packagingCost +
        otherCost
      ).toFixed(2)
    );
    const unitCost = Number((totalBatchCost / quantityProduced).toFixed(2));

    let productName = "General Production Batch";
    let sku: string | null = null;

    if (body.productId) {
      const prod = await prisma.product.findUnique({
        where: { id: body.productId },
        select: { id: true, name: true, sku: true },
      });
      if (prod) {
        productName = prod.name;
        sku = prod.sku;
      }
    }

    if (body.variationId) {
      const variation = await prisma.productVariation.findUnique({
        where: { id: body.variationId },
        select: { id: true, sku: true },
      });
      if (variation) {
        sku = variation.sku;
      }
    }

    const batchCode =
      body.batchCode?.trim() ||
      `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`;

    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.productionCostRecord.create({
        data: {
          productId: body.productId || null,
          productName,
          variationId: body.variationId || null,
          sku,
          batchCode,
          quantityProduced,
          materialCost,
          sewingCost,
          buttonsCost,
          labelsCost,
          packagingCost,
          otherCost,
          totalBatchCost,
          unitCost,
          recordedBy: admin.email,
          notes: body.notes?.trim() || null,
        },
      });

      if (body.applyToProductCost !== false && body.productId) {
        await tx.product.update({
          where: { id: body.productId },
          data: { productionCost: unitCost },
        });
      }

      if (body.variationId) {
        await tx.productVariation.update({
          where: { id: body.variationId },
          data: {
            quantityProduced: { increment: quantityProduced },
            ...(body.applyToProductCost !== false
              ? { productionCost: unitCost }
              : {}),
          },
        });
      }

      return created;
    });

    await logAdminActivity({
      admin,
      action: "PRODUCTION_COST_RECORDED",
      entityType: "ACCOUNTING",
      entityId: record.id,
      details: `Batch ${record.batchCode} for ${record.productName}: ${record.quantityProduced} units @ unit cost $${record.unitCost}`,
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/accounting/production-costs]", err);
    return NextResponse.json(
      { error: "Failed to record production cost" },
      { status: 500 }
    );
  }
}
