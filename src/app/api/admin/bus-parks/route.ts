import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "view_bus_parks" });
  if (error) return error;

  const busParks = await prisma.busPark.findMany({
    include: {
      _count: {
        select: { orders: true },
      },
    },
    orderBy: [{ state: "asc" }, { city: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ busParks });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ permission: "manage_bus_parks" });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name?: string;
      state?: string;
      city?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
      contactInfo?: string;
      pickupInstructions?: string;
      transportCharge?: number;
      isActive?: boolean;
      isApproved?: boolean;
    };

    const name = body.name?.trim();
    const state = body.state?.trim();
    const city = body.city?.trim();
    const address = body.address?.trim();
    const pickupInstructions = body.pickupInstructions?.trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const transportCharge = Math.max(0, Number(body.transportCharge ?? 0));

    if (!name || !state || !city || !address || !pickupInstructions) {
      return NextResponse.json(
        { error: "Name, state, city, full address, and pickup instructions are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return NextResponse.json(
        { error: "Valid latitude and longitude coordinates are required." },
        { status: 400 }
      );
    }

    const busPark = await prisma.busPark.create({
      data: {
        name,
        state,
        city,
        address,
        latitude,
        longitude,
        contactInfo: body.contactInfo?.trim() || null,
        pickupInstructions,
        transportCharge,
        isActive: body.isActive ?? true,
        isApproved: body.isApproved ?? true,
      },
      include: {
        _count: { select: { orders: true } },
      },
    });

    await logAdminActivity({
      admin,
      action: "BUS_PARK_CREATED",
      entityType: "BUS_PARK",
      entityId: busPark.id,
      details: `Created bus park "${busPark.name}" (${busPark.city}, ${busPark.state})`,
    });

    return NextResponse.json({ busPark }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/bus-parks]", err);
    return NextResponse.json(
      { error: "Failed to create bus park" },
      { status: 500 }
    );
  }
}
