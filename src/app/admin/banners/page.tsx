import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { BannersManager } from "@/components/admin/BannersManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "manage_banners" })) {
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

  const banners = await prisma.promotionalBanner.findMany({
    orderBy: [{ placement: "asc" }, { displayOrder: "asc" }],
  });

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <BannersManager initialBanners={banners} />
    </AdminShell>
  );
}
