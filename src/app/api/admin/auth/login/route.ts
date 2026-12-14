import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAnon } from "@/lib/supabase";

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

    let adminSessionPayload: {
      id: string;
      email: string;
      name: string;
      role: string;
    } | null = null;

    // 1. Check local/Prisma AdminUser record
    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (admin && (await verifyPassword(password, admin.passwordHash))) {
      adminSessionPayload = {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      };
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
          const role =
            (data.user.app_metadata?.role as string) ||
            (data.user.user_metadata?.role as string) ||
            "ADMIN";
          adminSessionPayload = {
            id: data.user.id,
            email: data.user.email || email,
            name:
              (data.user.user_metadata?.name as string) ||
              "Kanto Administrator",
            role,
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
