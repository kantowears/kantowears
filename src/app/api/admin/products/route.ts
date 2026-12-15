import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildVariationSku(baseSku: string, size: string, color: string): string {
  const s = size.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "");
  const c = color.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 8);
  return c && c !== "DEFAULT" ? `${baseSku}-${s}-${c}` : `${baseSku}-${s}`;
}

export async function GET() {
  const { error } = await requireAdminApi({ permission: "view_products" });
  if (error) return error;

  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
      variations: { orderBy: [{ color: "asc" }, { size: "asc" }] },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_products",
  });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name: string;
      slug?: string;
      sku: string;
      description: string;
      details?: string[];
      tags?: string[];
      price: number;
      discountPrice?: number | null;
      productionCost?: number;
      fabric?: string | null;
      badge?: string | null;
      colorway?: string;
      categoryId: string;
      isFeatured?: boolean;
      isBestSeller?: boolean;
      isNewArrival?: boolean;
      isPublished?: boolean;
      images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
      variations?: Array<{
        size: string;
        color?: string;
        stock: number;
        lowStockThreshold?: number;
      }>;
    };

    if (!body.name?.trim() || !body.sku?.trim() || !body.categoryId) {
      return NextResponse.json(
        { error: "Name, SKU, and category are required." },
        { status: 400 }
      );
    }

    const storeConfig = await prisma.storeConfig.findUnique({
      where: { id: "default" },
      select: { lowStockDefaultThreshold: true },
    });
    const defaultThreshold = storeConfig?.lowStockDefaultThreshold ?? 10;

    const slug = slugify(body.slug || body.name);
    const sku = body.sku.trim().toUpperCase();

    const images = (body.images || []).filter((i) => i.url?.trim());
    const hasExplicitPrimary = images.some((i) => i.isPrimary);

    const rawVariations = (body.variations || []).filter((v) => v.size?.trim());
    const seenVariationKeys = new Set<string>();
    const variations = rawVariations.filter((v) => {
      const size = v.size.trim().toUpperCase();
      const color = (v.color?.trim() || body.colorway?.trim() || "Default").trim();
      const key = `${size}::${color.toLowerCase()}`;
      if (seenVariationKeys.has(key)) return false;
      seenVariationKeys.add(key);
      return true;
    });

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => t.trim()).filter(Boolean)
      : [];

    const product = await prisma.product.create({
      data: {
        name: body.name.trim(),
        slug,
        sku,
        description: body.description?.trim() || "",
        details: JSON.stringify(body.details || []),
        tags: JSON.stringify(tags),
        price: Number(body.price),
        discountPrice:
          body.discountPrice !== undefined &&
          body.discountPrice !== null &&
          Number(body.discountPrice) > 0
            ? Number(body.discountPrice)
            : null,
        productionCost: Math.max(0, Number(body.productionCost ?? 0)),
        fabric: body.fabric?.trim() || null,
        badge: body.badge?.trim() || null,
        colorway: body.colorway?.trim() || "Obsidian Black",
        categoryId: body.categoryId,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: body.isNewArrival ?? true,
        isPublished: body.isPublished ?? true,
        images: {
          create: images.map((img, idx) => ({
            url: img.url.trim(),
            alt: img.alt?.trim() || body.name.trim(),
            displayOrder: idx,
            isPrimary: hasExplicitPrimary ? Boolean(img.isPrimary) : idx === 0,
          })),
        },
        variations: {
          create: variations.map((v) => {
            const size = v.size.trim().toUpperCase();
            const color = (v.color?.trim() || body.colorway?.trim() || "Default").trim();
            return {
              size,
              color,
              sku: buildVariationSku(sku, size, color),
              stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
              lowStockThreshold: Math.max(
                1,
                Math.floor(Number(v.lowStockThreshold) || defaultThreshold)
              ),
            };
          }),
        },
      },
      include: {
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
        variations: { orderBy: [{ color: "asc" }, { size: "asc" }] },
      },
    });

    await logAdminActivity({
      admin,
      action: "PRODUCT_CREATED",
      entityType: "PRODUCT",
      entityId: product.id,
      details: `Created product ${product.name} (${product.sku}) with ${product.variations.length} variations`,
    });

    revalidateStorefront();
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products]", err);
    return NextResponse.json(
      { error: "Failed to create product (SKU or slug may already exist)." },
      { status: 400 }
    );
  }
}
