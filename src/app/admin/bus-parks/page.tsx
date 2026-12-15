import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { BusParksManager } from "@/components/admin/BusParksManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { hasPermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminBusParksPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "view_bus_parks" })) {
    return (
      <AdminShell
        adminName={admin.name}
        adminEmail={admin.email}
        adminRole={admin.role}
        adminPermissions={admin.permissions}
      >
        <AccessDenied />
      </AdminShell>
    );
  }

  const busParks = await prisma.busPark.findMany({
    include: {
      _count: { select: { orders: true } },
    },
    orderBy: [{ state: "asc" }, { city: "asc" }, { name: "asc" }],
  });

  const canManage = hasPermission(admin, "manage_bus_parks");

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <BusParksManager initialBusParks={busParks} canManage={canManage} />
    </AdminShell>
  );
}
