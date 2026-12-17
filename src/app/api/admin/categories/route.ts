import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";
import { ensureCoreCategories } from "@/lib/categories";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_categories" });
  if (error) return error;

  try {
    await ensureCoreCategories();
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("[GET /api/admin/categories]", err);
    return NextResponse.json(
      { error: "Failed to load categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_categories",
  });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name: string;
      slug?: string;
      description?: string;
      image?: string;
      displayOrder?: number;
      isActive?: boolean;
      showOnHomepage?: boolean;
    };

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name: body.name.trim().toUpperCase(),
        slug: slugify(body.slug || body.name),
        description: body.description?.trim() || null,
        image: body.image?.trim() || null,
        displayOrder: Number(body.displayOrder) || 0,
        isActive: body.isActive ?? true,
        showOnHomepage: body.showOnHomepage ?? true,
      },
    });

    await logAdminActivity({
      admin,
      action: "CATEGORY_CREATED",
      entityType: "CATEGORY",
      entityId: category.id,
      details: `Created category ${category.name}`,
    });

    revalidateStorefront();

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/categories]", err);
    return NextResponse.json(
      { error: "Failed to create category (slug may already exist)." },
      { status: 400 }
    );
  }
}
