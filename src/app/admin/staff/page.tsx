import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { StaffManager, StaffUserRow } from "@/components/admin/StaffManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import {
  ALL_PERMISSIONS,
  normalizeRole,
  parsePermissions,
} from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { adminOnly: true })) {
    return (
      <AdminShell
        adminName={admin.name}
        adminEmail={admin.email}
        adminRole={admin.role}
        adminPermissions={admin.permissions}
      >
        <AccessDenied
          title="Administrator Access Only"
          message="Staff accounts and permission management are restricted to administrators."
        />
      </AdminShell>
    );
  }

  const rawUsers = await prisma.adminUser.findMany({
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
    },
  });

  const users: StaffUserRow[] = rawUsers.map((u) => {
    const role = normalizeRole(u.role);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      role,
      permissions:
        role === "ADMIN" ? ALL_PERMISSIONS : parsePermissions(u.permissions),
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    };
  });

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <StaffManager initialUsers={users} currentUserId={admin.id} />
    </AdminShell>
  );
}
