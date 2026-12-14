import { redirect } from "next/navigation";
import { getAdminSession, AdminSessionPayload } from "@/lib/auth";
import { AdminPermission, hasPermission, isAdminRole } from "@/lib/rbac";

export async function requireAdminPage(): Promise<AdminSessionPayload> {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export function canAccessPage(
  admin: AdminSessionPayload,
  options?: { permission?: AdminPermission; adminOnly?: boolean }
): boolean {
  if (options?.adminOnly) return isAdminRole(admin.role);
  if (options?.permission) return hasPermission(admin, options.permission);
  return true;
}
