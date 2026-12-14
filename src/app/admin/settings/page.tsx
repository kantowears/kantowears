import { getStoreConfig } from "@/lib/store-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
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
          message="Store settings, delivery configurations, and security defaults are restricted to administrators."
        />
      </AdminShell>
    );
  }

  const config = await getStoreConfig();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <SettingsManager initialConfig={config} />
    </AdminShell>
  );
}
