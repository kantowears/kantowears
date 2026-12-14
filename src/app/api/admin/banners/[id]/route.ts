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
      title?: string;
      subtitle?: string | null;
      ctaLabel?: string;
      destinationUrl?: string;
      imageUrl?: string;
      placement?: "HERO" | "MID_PAGE";
      displayOrder?: number;
      isActive?: boolean;
    };

    const banner = await prisma.promotionalBanner.update({
      where: { id },
      data: {
        title: body.title?.trim(),
        subtitle: body.subtitle,
        ctaLabel: body.ctaLabel?.trim(),
        destinationUrl: body.destinationUrl?.trim(),
        imageUrl: body.imageUrl?.trim(),
        placement: body.placement,
        displayOrder:
          body.displayOrder !== undefined ? Number(body.displayOrder) : undefined,
        isActive: body.isActive,
      },
    });
    return NextResponse.json({ banner });
  } catch {
    return NextResponse.json({ error: "Failed to update banner" }, { status: 400 });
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
    await prisma.promotionalBanner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete banner" }, { status: 400 });
  }
}
