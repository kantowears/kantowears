import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getStoreConfig } from "@/lib/store-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const config = await getStoreConfig();

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <SettingsManager initialConfig={config} />
    </AdminShell>
  );
}
