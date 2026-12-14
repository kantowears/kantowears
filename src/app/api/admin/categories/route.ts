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

  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name: string;
      slug?: string;
      description?: string;
      image?: string;
      displayOrder?: number;
      isActive?: boolean;
    };

    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        name: body.name.trim().toUpperCase(),
        slug: slugify(body.slug || body.name),
        description: body.description?.trim() || null,
        image: body.image?.trim() || null,
        displayOrder: Number(body.displayOrder) || 0,
        isActive: body.isActive ?? true,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/categories]", err);
    return NextResponse.json(
      { error: "Failed to create category (slug may already exist)." },
      { status: 400 }
    );
  }
}
