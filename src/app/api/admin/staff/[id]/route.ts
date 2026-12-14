import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { hashPassword } from "@/lib/auth";
import {
  ALL_PERMISSIONS,
  normalizeRole,
  parsePermissions,
  sanitizeStaffPermissions,
} from "@/lib/rbac";
import { logAdminActivity } from "@/lib/activity";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      name?: string;
      role?: string;
      permissions?: string[];
      isActive?: boolean;
      password?: string;
    };

    const existing = await prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (id === admin.id && body.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account." },
        { status: 400 }
      );
    }

    const nextRole = body.role ? normalizeRole(body.role) : normalizeRole(existing.role);
    if (id === admin.id && nextRole !== "ADMIN") {
      return NextResponse.json(
        { error: "You cannot demote your own administrator role." },
        { status: 400 }
      );
    }

    const nextPermissions =
      nextRole === "ADMIN"
        ? ALL_PERMISSIONS
        : body.permissions !== undefined
        ? sanitizeStaffPermissions(body.permissions)
        : parsePermissions(existing.permissions);

    let passwordHash: string | undefined;
    if (body.password && body.password.trim().length > 0) {
      if (body.password.trim().length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      passwordHash = await hashPassword(body.password.trim());
    }

    const updated = await prisma.adminUser.update({
      where: { id },
      data: {
        name: body.name?.trim() || undefined,
        role: nextRole,
        permissions: JSON.stringify(nextPermissions),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        permissions: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await logAdminActivity({
      admin,
      action: "STAFF_UPDATED",
      entityType: "STAFF",
      entityId: updated.id,
      details: `Updated ${updated.email} (${nextRole}, active=${updated.isActive})`,
    });

    return NextResponse.json({
      user: {
        ...updated,
        role: nextRole,
        permissions: nextPermissions,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/admin/staff/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update account" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  const { id } = await context.params;
  if (id === admin.id) {
    return NextResponse.json(
      { error: "You cannot delete your own account." },
      { status: 400 }
    );
  }

  try {
    const deleted = await prisma.adminUser.delete({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    await logAdminActivity({
      admin,
      action: "STAFF_DELETED",
      entityType: "STAFF",
      entityId: deleted.id,
      details: `Deleted ${deleted.role} account ${deleted.email}`,
    });

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 400 }
    );
  }
}
