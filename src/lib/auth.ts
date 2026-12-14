import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  ALL_PERMISSIONS,
  AdminPermission,
  isAdminRole,
  normalizeRole,
  parsePermissions,
} from "@/lib/rbac";

export const ADMIN_COOKIE_NAME = "kanto_admin_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.ADMIN_JWT_SECRET ||
    "kanto-luxury-wears-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions?: AdminPermission[];
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signAdminToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.id === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      typeof payload.role === "string"
    ) {
      const role = normalizeRole(payload.role);
      const permissions = isAdminRole(role)
        ? ALL_PERMISSIONS
        : parsePermissions(
            Array.isArray(payload.permissions)
              ? (payload.permissions as string[])
              : undefined
          );
      return {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role,
        permissions,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = await verifyAdminToken(token);
  if (!verified) return null;

  try {
    const dbUser = await prisma.adminUser.findUnique({
      where: { id: verified.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        permissions: true,
        isActive: true,
      },
    });
    if (dbUser) {
      if (!dbUser.isActive) return null;
      const role = normalizeRole(dbUser.role);
      return {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role,
        permissions: isAdminRole(role)
          ? ALL_PERMISSIONS
          : parsePermissions(dbUser.permissions),
      };
    }
  } catch {
    // Fallback to verified JWT payload if DB lookup fails
  }

  return verified;
}
