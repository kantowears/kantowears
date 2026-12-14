import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ variationId: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { variationId } = await context.params;
  try {
    const body = (await request.json()) as {
      stock?: number;
      lowStockThreshold?: number;
    };

    const variation = await prisma.productVariation.update({
      where: { id: variationId },
      data: {
        stock:
          body.stock !== undefined
            ? Math.max(0, Math.floor(Number(body.stock)))
            : undefined,
        lowStockThreshold:
          body.lowStockThreshold !== undefined
            ? Math.max(1, Math.floor(Number(body.lowStockThreshold)))
            : undefined,
      },
    });

    return NextResponse.json({ variation });
  } catch {
    return NextResponse.json(
      { error: "Failed to update inventory" },
      { status: 400 }
    );
  }
}
