import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
      variations: { orderBy: { size: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name: string;
      slug?: string;
      sku: string;
      description: string;
      details?: string[];
      price: number;
      discountPrice?: number | null;
      badge?: string | null;
      colorway?: string;
      categoryId: string;
      isFeatured?: boolean;
      isBestSeller?: boolean;
      isNewArrival?: boolean;
      isPublished?: boolean;
      images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
      variations?: Array<{ size: string; stock: number; lowStockThreshold?: number }>;
    };

    if (!body.name?.trim() || !body.sku?.trim() || !body.categoryId) {
      return NextResponse.json(
        { error: "Name, SKU, and category are required." },
        { status: 400 }
      );
    }

    const slug = slugify(body.slug || body.name);
    const sku = body.sku.trim().toUpperCase();

    const images = (body.images || []).filter((i) => i.url?.trim());
    const variations = (body.variations || []).filter((v) => v.size?.trim());

    const product = await prisma.product.create({
      data: {
        name: body.name.trim(),
        slug,
        sku,
        description: body.description?.trim() || "",
        details: JSON.stringify(body.details || []),
        price: Number(body.price),
        discountPrice:
          body.discountPrice !== undefined && body.discountPrice !== null && Number(body.discountPrice) > 0
            ? Number(body.discountPrice)
            : null,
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
            isPrimary: idx === 0 || Boolean(img.isPrimary),
          })),
        },
        variations: {
          create: variations.map((v) => ({
            size: v.size.trim().toUpperCase(),
            color: body.colorway?.trim() || "Default",
            sku: `${sku}-${v.size.trim().toUpperCase().replace(/\s+/g, "")}`,
            stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
            lowStockThreshold: Math.max(1, Math.floor(Number(v.lowStockThreshold) || 5)),
          })),
        },
      },
      include: {
        category: true,
        images: true,
        variations: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products]", err);
    return NextResponse.json(
      { error: "Failed to create product. Ensure SKU and slug are unique." },
      { status: 400 }
    );
  }
}
