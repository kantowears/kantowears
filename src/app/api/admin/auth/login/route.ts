import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  AdminSessionPayload,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAnon } from "@/lib/supabase";
import {
  ALL_PERMISSIONS,
  isAdminRole,
  normalizeRole,
  parsePermissions,
} from "@/lib/rbac";
import { logAdminActivity } from "@/lib/activity";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    let adminSessionPayload: AdminSessionPayload | null = null;

    // 1. Check local/Prisma AdminUser record
    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (admin) {
      if (!admin.isActive) {
        return NextResponse.json(
          { error: "This account has been deactivated. Contact an administrator." },
          { status: 403 }
        );
      }
      if (await verifyPassword(password, admin.passwordHash)) {
        const role = normalizeRole(admin.role);
        adminSessionPayload = {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role,
          permissions: isAdminRole(role)
            ? ALL_PERMISSIONS
            : parsePermissions(admin.permissions),
        };
        await prisma.adminUser.update({
          where: { id: admin.id },
          data: { lastLoginAt: new Date() },
        });
      }
    }

    // 2. If configured, also allow Supabase Auth admin login for authorized admin emails
    if (!adminSessionPayload) {
      const supabase = getSupabaseAnon();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (!error && data.user) {
          const rawRole =
            (data.user.app_metadata?.role as string) ||
            (data.user.user_metadata?.role as string) ||
            "ADMIN";
          const role = normalizeRole(rawRole);
          adminSessionPayload = {
            id: data.user.id,
            email: data.user.email || email,
            name:
              (data.user.user_metadata?.name as string) ||
              "Kanto Administrator",
            role,
            permissions: ALL_PERMISSIONS,
          };
        }
      }
    }

    if (!adminSessionPayload) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    await logAdminActivity({
      admin: adminSessionPayload,
      action: "ADMIN_LOGIN",
      entityType: "AUTH",
      entityId: adminSessionPayload.id,
      details: `${adminSessionPayload.role} signed in`,
    });

    const token = await signAdminToken(adminSessionPayload);

    const response = NextResponse.json({ admin: adminSessionPayload });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("[POST /api/admin/auth/login]", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
