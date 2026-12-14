import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_categories",
  });
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      image?: string | null;
      displayOrder?: number;
      isActive?: boolean;
      showOnHomepage?: boolean;
    };

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: body.name ? body.name.trim().toUpperCase() : undefined,
        description: body.description,
        image: body.image,
        displayOrder:
          body.displayOrder !== undefined ? Number(body.displayOrder) : undefined,
        isActive: body.isActive,
        showOnHomepage: body.showOnHomepage,
      },
    });

    await logAdminActivity({
      admin,
      action: "CATEGORY_UPDATED",
      entityType: "CATEGORY",
      entityId: category.id,
      details: `Updated category ${category.name}`,
    });

    revalidateStorefront();

    return NextResponse.json({ category });
  } catch (err) {
    console.error("[PATCH /api/admin/categories/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_categories",
  });
  if (error) return error;

  const { id } = await context.params;
  try {
    const deleted = await prisma.category.delete({ where: { id } });
    await logAdminActivity({
      admin,
      action: "CATEGORY_DELETED",
      entityType: "CATEGORY",
      entityId: deleted.id,
      details: `Deleted category ${deleted.name}`,
    });
    revalidateStorefront();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete category that still contains products." },
      { status: 400 }
    );
  }
}
