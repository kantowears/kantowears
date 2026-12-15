import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_bus_parks" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const existing = await prisma.busPark.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Bus park not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      name?: string;
      state?: string;
      city?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
      contactInfo?: string | null;
      pickupInstructions?: string;
      transportCharge?: number;
      isActive?: boolean;
      isApproved?: boolean;
    };

    const busPark = await prisma.busPark.update({
      where: { id },
      data: {
        name: body.name !== undefined ? body.name.trim() : existing.name,
        state: body.state !== undefined ? body.state.trim() : existing.state,
        city: body.city !== undefined ? body.city.trim() : existing.city,
        address: body.address !== undefined ? body.address.trim() : existing.address,
        latitude:
          body.latitude !== undefined && Number.isFinite(Number(body.latitude))
            ? Number(body.latitude)
            : existing.latitude,
        longitude:
          body.longitude !== undefined && Number.isFinite(Number(body.longitude))
            ? Number(body.longitude)
            : existing.longitude,
        contactInfo:
          body.contactInfo !== undefined
            ? body.contactInfo?.trim() || null
            : existing.contactInfo,
        pickupInstructions:
          body.pickupInstructions !== undefined
            ? body.pickupInstructions.trim()
            : existing.pickupInstructions,
        transportCharge:
          body.transportCharge !== undefined
            ? Math.max(0, Number(body.transportCharge))
            : existing.transportCharge,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        isApproved:
          body.isApproved !== undefined ? Boolean(body.isApproved) : existing.isApproved,
      },
      include: {
        _count: { select: { orders: true } },
      },
    });

    await logAdminActivity({
      admin,
      action: "BUS_PARK_UPDATED",
      entityType: "BUS_PARK",
      entityId: busPark.id,
      details: `Updated bus park "${busPark.name}" (active=${busPark.isActive}, approved=${busPark.isApproved})`,
    });

    return NextResponse.json({ busPark });
  } catch (err) {
    console.error("[PATCH /api/admin/bus-parks/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update bus park" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ permission: "manage_bus_parks" });
  if (error) return error;

  const { id } = await context.params;

  try {
    const existing = await prisma.busPark.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Bus park not found" }, { status: 404 });
    }

    if (existing._count.orders > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because it is referenced by ${existing._count.orders} existing order(s). Deactivate it instead.`,
        },
        { status: 409 }
      );
    }

    await prisma.busPark.delete({ where: { id } });

    await logAdminActivity({
      admin,
      action: "BUS_PARK_DELETED",
      entityType: "BUS_PARK",
      entityId: id,
      details: `Deleted bus park "${existing.name}" (${existing.city}, ${existing.state})`,
    });

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("[DELETE /api/admin/bus-parks/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete bus park" },
      { status: 500 }
    );
  }
}
