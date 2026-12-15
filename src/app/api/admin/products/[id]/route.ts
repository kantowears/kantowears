import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

function buildVariationSku(baseSku: string, size: string, color: string): string {
  const s = size.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "");
  const c = color.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 8);
  return c && c !== "DEFAULT" ? `${baseSku}-${s}-${c}` : `${baseSku}-${s}`;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_products",
  });
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      details?: string[];
      tags?: string[];
      price?: number;
      discountPrice?: number | null;
      productionCost?: number;
      fabric?: string | null;
      badge?: string | null;
      colorway?: string;
      categoryId?: string;
      isFeatured?: boolean;
      isBestSeller?: boolean;
      isNewArrival?: boolean;
      isPublished?: boolean;
      images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
      variations?: Array<{
        id?: string;
        size: string;
        color?: string;
        stock: number;
        lowStockThreshold?: number;
      }>;
    };

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const storeConfig = await prisma.storeConfig.findUnique({
      where: { id: "default" },
      select: { lowStockDefaultThreshold: true },
    });
    const defaultThreshold = storeConfig?.lowStockDefaultThreshold ?? 10;

    const updated = await prisma.$transaction(async (tx) => {
      if (body.images) {
        const cleanImages = body.images.filter((i) => i.url?.trim());
        const hasExplicitPrimary = cleanImages.some((i) => i.isPrimary);
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (cleanImages.length > 0) {
          await tx.productImage.createMany({
            data: cleanImages.map((img, idx) => ({
              productId: id,
              url: img.url.trim(),
              alt: img.alt?.trim() || body.name || existing.name,
              displayOrder: idx,
              isPrimary: hasExplicitPrimary ? Boolean(img.isPrimary) : idx === 0,
            })),
          });
        }
      }

      if (body.variations) {
        const incomingKeys = new Set<string>();
        for (const v of body.variations) {
          if (!v.size?.trim()) continue;
          const size = v.size.trim().toUpperCase();
          const color = (v.color?.trim() || body.colorway?.trim() || existing.colorway || "Default").trim();
          const key = `${size}::${color.toLowerCase()}`;
          if (incomingKeys.has(key)) continue;
          incomingKeys.add(key);

          const existingVar = v.id
            ? await tx.productVariation.findUnique({ where: { id: v.id } })
            : await tx.productVariation.findFirst({
                where: {
                  productId: id,
                  size,
                  color: { equals: color, mode: "insensitive" },
                },
              });

          if (existingVar) {
            await tx.productVariation.update({
              where: { id: existingVar.id },
              data: {
                size,
                color,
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
                color,
                sku: buildVariationSku(existing.sku, size, color),
                stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
                lowStockThreshold: Math.max(
                  1,
                  Math.floor(Number(v.lowStockThreshold) || defaultThreshold)
                ),
              },
            });
          }
        }
      }

      const tags = Array.isArray(body.tags)
        ? JSON.stringify(body.tags.map((t) => t.trim()).filter(Boolean))
        : undefined;

      return tx.product.update({
        where: { id },
        data: {
          name: body.name?.trim(),
          description: body.description?.trim(),
          details: body.details ? JSON.stringify(body.details) : undefined,
          tags,
          price: body.price !== undefined ? Number(body.price) : undefined,
          discountPrice:
            body.discountPrice !== undefined
              ? body.discountPrice && Number(body.discountPrice) > 0
                ? Number(body.discountPrice)
                : null
              : undefined,
          productionCost:
            body.productionCost !== undefined
              ? Math.max(0, Number(body.productionCost))
              : undefined,
          fabric:
            body.fabric !== undefined ? body.fabric?.trim() || null : undefined,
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
          variations: { orderBy: [{ color: "asc" }, { size: "asc" }] },
        },
      });
    });

    await logAdminActivity({
      admin,
      action: "PRODUCT_UPDATED",
      entityType: "PRODUCT",
      entityId: updated.id,
      details: `Updated product ${updated.name} (${updated.sku})`,
    });

    revalidateStorefront();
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
  const { admin, error } = await requireAdminApi({
    permission: "manage_products",
  });
  if (error) return error;

  const { id } = await context.params;
  try {
    const deleted = await prisma.product.delete({ where: { id } });

    await logAdminActivity({
      admin,
      action: "PRODUCT_DELETED",
      entityType: "PRODUCT",
      entityId: deleted.id,
      details: `Deleted product ${deleted.name} (${deleted.sku}); historical order records preserved.`,
    });

    revalidateStorefront();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/products/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 400 }
    );
  }
}
