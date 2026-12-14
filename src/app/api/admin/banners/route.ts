import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_banners" });
  if (error) return error;

  const banners = await prisma.promotionalBanner.findMany({
    orderBy: [{ placement: "asc" }, { displayOrder: "asc" }],
  });
  return NextResponse.json({ banners });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({
    permission: "manage_banners",
  });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      title: string;
      subtitle?: string;
      ctaLabel?: string;
      destinationUrl?: string;
      imageUrl: string;
      placement?: "HERO" | "MID_PAGE";
      displayOrder?: number;
      isActive?: boolean;
    };

    if (!body.title?.trim() || !body.imageUrl?.trim()) {
      return NextResponse.json(
        { error: "Title and image URL are required." },
        { status: 400 }
      );
    }

    const banner = await prisma.promotionalBanner.create({
      data: {
        title: body.title.trim(),
        subtitle: body.subtitle?.trim() || null,
        ctaLabel: body.ctaLabel?.trim() || "SHOP NOW",
        destinationUrl: body.destinationUrl?.trim() || "/shop",
        imageUrl: body.imageUrl.trim(),
        placement: body.placement === "MID_PAGE" ? "MID_PAGE" : "HERO",
        displayOrder: Number(body.displayOrder) || 0,
        isActive: body.isActive ?? true,
      },
    });

    await logAdminActivity({
      admin,
      action: "BANNER_CREATED",
      entityType: "BANNER",
      entityId: banner.id,
      details: `Created banner "${banner.title}"`,
    });

    revalidateStorefront();

    return NextResponse.json({ banner }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/banners]", err);
    return NextResponse.json(
      { error: "Failed to create banner" },
      { status: 400 }
    );
  }
}
