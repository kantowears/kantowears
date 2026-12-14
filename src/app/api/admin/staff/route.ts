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
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const { error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: "desc" },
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

  return NextResponse.json({
    users: users.map((u) => ({
      ...u,
      role: normalizeRole(u.role),
      permissions:
        normalizeRole(u.role) === "ADMIN"
          ? ALL_PERMISSIONS
          : parsePermissions(u.permissions),
    })),
  });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      permissions?: string[];
    };

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Name, valid email, and a password of at least 8 characters are required.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const role = normalizeRole(body.role || "STAFF");
    const permissions =
      role === "ADMIN"
        ? ALL_PERMISSIONS
        : sanitizeStaffPermissions(body.permissions);

    const passwordHash = await hashPassword(password);

    // Sync to Supabase Auth if configured
    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin) {
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role, permissions },
        user_metadata: { name, role },
      });
    }

    const created = await prisma.adminUser.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        permissions: JSON.stringify(permissions),
        isActive: true,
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
      action: "STAFF_CREATED",
      entityType: "STAFF",
      entityId: created.id,
      details: `Created ${role} account for ${created.email}`,
    });

    return NextResponse.json(
      {
        user: {
          ...created,
          role,
          permissions,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/admin/staff]", err);
    return NextResponse.json(
      { error: "Failed to create staff account" },
      { status: 400 }
    );
  }
}
