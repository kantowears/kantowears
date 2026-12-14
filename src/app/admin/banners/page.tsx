import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { BannersManager } from "@/components/admin/BannersManager";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const banners = await prisma.promotionalBanner.findMany({
    orderBy: [{ placement: "asc" }, { displayOrder: "asc" }],
  });

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <BannersManager initialBanners={banners} />
    </AdminShell>
  );
}
