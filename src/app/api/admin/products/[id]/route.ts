import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      details?: string[];
      price?: number;
      discountPrice?: number | null;
      badge?: string | null;
      colorway?: string;
      categoryId?: string;
      isFeatured?: boolean;
      isBestSeller?: boolean;
      isNewArrival?: boolean;
      isPublished?: boolean;
      images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
      variations?: Array<{ size: string; stock: number; lowStockThreshold?: number }>;
    };

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: body.images
            .filter((i) => i.url?.trim())
            .map((img, idx) => ({
              productId: id,
              url: img.url.trim(),
              alt: img.alt?.trim() || body.name || existing.name,
              displayOrder: idx,
              isPrimary: idx === 0 || Boolean(img.isPrimary),
            })),
        });
      }

      if (body.variations) {
        for (const v of body.variations) {
          const size = v.size.trim().toUpperCase();
          const existingVar = await tx.productVariation.findFirst({
            where: { productId: id, size },
          });
          if (existingVar) {
            await tx.productVariation.update({
              where: { id: existingVar.id },
              data: {
                stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
                lowStockThreshold: Math.max(
                  1,
                  Math.floor(Number(v.lowStockThreshold) || existingVar.lowStockThreshold)
                ),
              },
            });
          } else {
            await tx.productVariation.create({
              data: {
                productId: id,
                size,
                color: body.colorway || existing.colorway,
                sku: `${existing.sku}-${size.replace(/\s+/g, "")}`,
                stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
                lowStockThreshold: Math.max(1, Math.floor(Number(v.lowStockThreshold) || 5)),
              },
            });
          }
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          name: body.name?.trim(),
          description: body.description?.trim(),
          details: body.details ? JSON.stringify(body.details) : undefined,
          price: body.price !== undefined ? Number(body.price) : undefined,
          discountPrice:
            body.discountPrice !== undefined
              ? body.discountPrice && Number(body.discountPrice) > 0
                ? Number(body.discountPrice)
                : null
              : undefined,
          badge: body.badge !== undefined ? body.badge || null : undefined,
          colorway: body.colorway?.trim(),
          categoryId: body.categoryId,
          isFeatured: body.isFeatured,
          isBestSeller: body.isBestSeller,
          isNewArrival: body.isNewArrival,
          isPublished: body.isPublished,
        },
        include: {
          category: true,
          images: { orderBy: { displayOrder: "asc" } },
          variations: true,
        },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/products/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/products/[id]]", err);
    return NextResponse.json(
      { error: "Cannot delete product linked to existing orders; unpublish it instead." },
      { status: 400 }
    );
  }
}
