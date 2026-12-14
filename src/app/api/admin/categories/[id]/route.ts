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
      description?: string | null;
      image?: string | null;
      displayOrder?: number;
      isActive?: boolean;
    };

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: body.name?.trim().toUpperCase(),
        description: body.description,
        image: body.image,
        displayOrder:
          body.displayOrder !== undefined ? Number(body.displayOrder) : undefined,
        isActive: body.isActive,
      },
    });
    return NextResponse.json({ category });
  } catch (err) {
    console.error("[PATCH /api/admin/categories/[id]]", err);
    return NextResponse.json({ error: "Failed to update category" }, { status: 400 });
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
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete category that still contains products." },
      { status: 400 }
    );
  }
}
